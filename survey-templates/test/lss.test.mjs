import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildLss, countQuestions, normalizeTemplate, validateTemplate } from '../lib/lss.mjs';
import { loadTemplates } from '../build.mjs';

/** Minimalna kontrola poprawności XML: zbalansowane znaczniki, z pominięciem sekcji CDATA. */
function assertWellFormed(xml) {
  const stripped = xml.replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, '').replace(/^<\?xml[^>]*\?>/, '');
  const stack = [];
  for (const m of stripped.matchAll(/<(\/?)([A-Za-z_][\w.-]*)[^>]*?(\/?)>/g)) {
    const [, closing, name, selfClosing] = m;
    if (selfClosing) continue;
    if (closing) assert.equal(stack.pop(), name, `niezamknięty znacznik przed </${name}>`);
    else stack.push(name);
  }
  assert.deepEqual(stack, [], 'wszystkie znaczniki zamknięte');
  assert.equal(/[<>]/.test(stripped.replace(/<[^>]+>/g, '')), false, 'brak surowych znaków < > poza znacznikami');
}

const rows = (xml, table) => {
  const block = xml.match(new RegExp(`<${table}>([\\s\\S]*?)</${table}>`));
  return block ? (block[1].match(/<row>/g) || []).length : 0;
};

const minimal = () => ({
  id: 'test-ankieta',
  languages: ['pl', 'en'],
  title: ['Tytuł', 'Title'],
  groups: [{
    title: ['Grupa', 'Group'],
    questions: [
      { code: 'Q1', type: 'radio', mandatory: true, other: true, text: ['Pytanie?', 'Question?'], options: [{ code: '1', text: ['Tak', 'Yes'] }, { code: '2', text: ['Nie', 'No'] }] },
      { code: 'Q2', type: 'array', text: ['Tablica', 'Array'], subquestions: [{ code: 'A', text: ['Wiersz A', 'Row A'] }, { code: 'B', text: ['Wiersz B', 'Row B'] }], options: '@agree' },
      { code: 'Q3', type: 'longtext', relevance: 'Q1.NAOK == 1', text: ['Dlaczego?', 'Why?'], cssClass: 'lc-interviewer', attributesL10n: { em_validation_q_tip: ['Podpowiedź', 'Hint'] } },
    ],
  }],
});
const scales = { agree: [{ code: '1', text: ['Nie', 'No'] }, { code: '2', text: ['Tak', 'Yes'] }] };

test('normalizeTemplate rozwija pary językowe i zestawy odpowiedzi', () => {
  const def = normalizeTemplate(minimal(), scales);
  assert.deepEqual(def.title, { pl: 'Tytuł', en: 'Title' });
  assert.deepEqual(def.groups[0].questions[1].options[1], { code: '2', text: { pl: 'Tak', en: 'Yes' } });
  assert.deepEqual(def.groups[0].questions[2].attributesL10n.em_validation_q_tip, { pl: 'Podpowiedź', en: 'Hint' });
  assert.deepEqual(def.languages, ['pl', 'en'], 'lista języków nie jest traktowana jak para tłumaczeń');
  assert.throws(() => normalizeTemplate({ ...minimal(), groups: [{ title: ['a', 'b'], questions: [{ code: 'X', type: 'radio', text: ['a', 'b'], options: '@brak' }] }] }, scales), /nieznany zestaw/);
});

test('validateTemplate zgłasza typowe błędy definicji', () => {
  const check = (mutate, pattern) => {
    const def = normalizeTemplate(minimal(), scales);
    mutate(def);
    const errors = validateTemplate(def);
    assert.ok(errors.some((e) => pattern.test(e)), `oczekiwano błędu ${pattern}, jest: ${JSON.stringify(errors)}`);
  };
  assert.deepEqual(validateTemplate(normalizeTemplate(minimal(), scales)), []);
  check((d) => { d.id = 'Zła Nazwa'; }, /kebab-case/);
  check((d) => { delete d.title.en; }, /title: brak tłumaczenia „en”/);
  check((d) => { d.groups[0].questions[0].code = '1Q'; }, /kod musi zaczynać się literą/);
  check((d) => { d.groups[0].questions[1].code = 'q1'; }, /zduplikowany kod pytania/);
  check((d) => { d.groups[0].questions[0].type = 'slider'; }, /nieznany typ/);
  check((d) => { d.groups[0].questions[0].options = [d.groups[0].questions[0].options[0]]; }, /co najmniej 2 opcji/);
  check((d) => { d.groups[0].questions[0].options[1].code = 'ZADLUGI'; }, /nieprawidłowy kod/);
  check((d) => { d.groups[0].questions[1].subquestions = []; }, /wymaga podpytań/);
  check((d) => { d.groups[0].questions[2].other = true; }, /„Inne” jest dostępna tylko/);
  check((d) => { d.settings = { nieistnieje: 'Y' }; }, /nieznane ustawienie/);
  check((d) => { d.groups = []; }, /co najmniej jedną grupę/);
});

test('buildLss tworzy poprawny dokument z oboma językami', () => {
  const def = normalizeTemplate(minimal(), scales);
  const xml = buildLss(def, { sid: 424242 });
  assertWellFormed(xml);
  assert.match(xml, /<LimeSurveyDocType>Survey<\/LimeSurveyDocType>/);
  assert.match(xml, /<language>pl<\/language>\s*<language>en<\/language>/);
  assert.equal(rows(xml, 'groups'), 1);
  assert.equal(rows(xml, 'group_l10ns'), 2);
  assert.equal(rows(xml, 'questions'), 3);
  assert.equal(rows(xml, 'subquestions'), 2);
  assert.equal(rows(xml, 'question_l10ns'), (3 + 2) * 2);
  assert.equal(rows(xml, 'answers'), 4);
  assert.equal(rows(xml, 'answer_l10ns'), 8);
  assert.equal(rows(xml, 'surveys'), 1);
  assert.equal(rows(xml, 'surveys_languagesettings'), 2);
  assert.match(xml, /<additional_languages><!\[CDATA\[en\]\]><\/additional_languages>/);
  assert.match(xml, /<relevance><!\[CDATA\[Q1\.NAOK == 1\]\]><\/relevance>/);
  assert.match(xml, /<attribute><!\[CDATA\[cssclass\]\]><\/attribute>\s*<value><!\[CDATA\[lc-interviewer\]\]><\/value>/);
  assert.match(xml, /<other><!\[CDATA\[Y\]\]><\/other>/);
  assert.match(xml, /<sid><!\[CDATA\[424242\]\]><\/sid>/);
  assert.match(xml, /surveyls_email_invite_subj><!\[CDATA\[Zaproszenie do ankiety/);
  assert.equal(countQuestions(def), 3);
});

test('buildLss zabezpiecza treść przed zamknięciem sekcji CDATA', () => {
  const def = normalizeTemplate(minimal(), scales);
  def.groups[0].questions[0].text.pl = 'Czy a < b && b > c? ]]> <script>alert(1)</script>';
  const xml = buildLss(def);
  assertWellFormed(xml);
  assert.ok(xml.includes(']]]]><![CDATA[>'), 'sekwencja ]]> jest dzielona między dwie sekcje CDATA');
});

test('buildLss odrzuca nieprawidłową definicję i jest deterministyczny', () => {
  const bad = normalizeTemplate(minimal(), scales);
  bad.groups[0].questions[0].code = '!!';
  assert.throws(() => buildLss(bad), /Nieprawidłowa definicja/);
  const def = normalizeTemplate(minimal(), scales);
  assert.equal(buildLss(def), buildLss(def));
});

test('atrybuty uczestnika trafiają do ustawień ankiety w obu językach', () => {
  const def = normalizeTemplate({ ...minimal(), tokenAttributes: [{ name: ['Telefon', 'Phone'] }, { name: ['Notatka', 'Note'], mandatory: true }] }, scales);
  const xml = buildLss(def);
  const desc = JSON.parse(xml.match(/<attributedescriptions><!\[CDATA\[(.*?)\]\]>/)[1]);
  assert.deepEqual(Object.keys(desc), ['attribute_1', 'attribute_2']);
  assert.equal(desc.attribute_1.description, 'Telefon');
  assert.equal(desc.attribute_2.mandatory, 'Y');
  const captions = [...xml.matchAll(/<surveyls_attributecaptions><!\[CDATA\[(.*?)\]\]>/g)].map((m) => JSON.parse(m[1]));
  assert.deepEqual(captions, [{ attribute_1: 'Telefon', attribute_2: 'Notatka' }, { attribute_1: 'Phone', attribute_2: 'Note' }]);
});

const uploadDef = (attributes) => normalizeTemplate({
  ...minimal(),
  groups: [{ title: ['Zdjęcia', 'Photos'], questions: [{ code: 'PHOTOS', type: 'upload', text: ['Zdjęcia', 'Photos'], attributes }] }],
}, scales);
const PHOTO_ATTRS = { allowed_filetypes: 'jpg, jpeg, png, heic, heif, pdf', max_filesize: '10240', max_num_of_files: '10', min_num_of_files: '0', show_title: '1', show_comment: '1' };

test('pytanie „upload” trafia do pliku jako przesyłanie plików z atrybutami', () => {
  const xml = buildLss(uploadDef(PHOTO_ATTRS));
  assertWellFormed(xml);
  assert.match(xml, /<type><!\[CDATA\[\|\]\]><\/type>/, 'kod typu LimeSurvey „|”');
  for (const [name, value] of Object.entries(PHOTO_ATTRS)) {
    assert.match(xml, new RegExp(`<attribute><!\\[CDATA\\[${name}\\]\\]></attribute>\\s*<value><!\\[CDATA\\[${value}\\]\\]></value>`), name);
  }
  assert.equal(rows(xml, 'answers'), 0, 'bez opcji odpowiedzi');
  assert.equal(rows(xml, 'subquestions'), 0, 'bez podpytań');
});

test('validateTemplate sprawdza atrybuty pytania „upload”', () => {
  const check = (attributes, pattern) => {
    const errors = validateTemplate(uploadDef(attributes));
    assert.ok(errors.some((e) => pattern.test(e)), `oczekiwano błędu ${pattern}, jest: ${JSON.stringify(errors)}`);
  };
  assert.deepEqual(validateTemplate(uploadDef(PHOTO_ATTRS)), []);
  check({}, /wymaga atrybutu allowed_filetypes/);
  check({ ...PHOTO_ATTRS, max_filesize: undefined }, /wymaga atrybutu max_filesize/);
  check({ ...PHOTO_ATTRS, allowed_filetypes: '.jpg; PNG' }, /lista rozszerzeń/);
  check({ ...PHOTO_ATTRS, max_filesize: '10 MB' }, /max_filesize to dodatnia liczba/);
  check({ ...PHOTO_ATTRS, max_num_of_files: '0' }, /max_num_of_files to dodatnia liczba/);
  check({ ...PHOTO_ATTRS, min_num_of_files: '11' }, /min_num_of_files nie może być większe/);
  const withOptions = uploadDef(PHOTO_ATTRS);
  withOptions.groups[0].questions[0].options = [{ code: '1', text: { pl: 'a', en: 'a' } }, { code: '2', text: { pl: 'b', en: 'b' } }];
  assert.ok(validateTemplate(withOptions).some((e) => /nie przyjmuje opcji/.test(e)));
});

test('formularz zgłoszenia szkody: zdjęcia z telefonu, pytania warunkowe i zgody', () => {
  const { templates } = loadTemplates();
  const def = templates.find((t) => t.id === 'zgloszenie-szkody');
  assert.ok(def, 'szablon zgloszenie-szkody istnieje');
  assert.equal(def.category, 'insurance');
  assert.equal(def.settings?.datestamp, 'Y', 'data zgłoszenia zapisywana z odpowiedzią');
  const questions = new Map(def.groups.flatMap((g) => g.questions.map((q) => [q.code, { ...q, group: g }])));
  const q = (code) => {
    assert.ok(questions.has(code), `brak pytania ${code}`);
    return questions.get(code);
  };

  // Zdjęcia: formaty z aparatu telefonu (także HEIC z iPhone'a) i PDF, rozsądne limity, tytuł i opis zdjęcia.
  // LimeSurvey porównuje z listą także rozszerzenie wywnioskowane z typu MIME pliku: JPEG → „jpg”,
  // a zdjęcie HEIC bywa rozpoznane jako image/heic („heic”) albo image/heif („heif”) — stąd obie pary.
  const photos = q('PHOTOS');
  assert.equal(photos.type, 'upload');
  for (const code of ['PHOTOS', 'DOCS']) {
    const types = q(code).attributes.allowed_filetypes.split(',').map((s) => s.trim());
    for (const ext of ['jpg', 'jpeg', 'png', 'heic', 'heif', 'pdf']) assert.ok(types.includes(ext), `${code} przyjmuje .${ext}`);
  }
  const maxKb = Number(photos.attributes.max_filesize);
  assert.ok(maxKb >= 5120 && maxKb <= 20480, 'limit pliku 5–20 MB (zdjęcie z telefonu ma zwykle 2–6 MB)');
  const maxFiles = Number(photos.attributes.max_num_of_files);
  assert.ok(maxFiles >= 5 && maxFiles <= 20, 'od 5 do 20 zdjęć');
  assert.equal(photos.attributes.show_title, '1');
  assert.equal(photos.attributes.show_comment, '1');
  assert.ok(/HEIC/.test(photos.help.pl) && /HEIC/.test(photos.help.en), 'pomoc wymienia dozwolone formaty');

  // Data i miejsce zdarzenia.
  assert.equal(q('EVDATE').type, 'date');
  assert.equal(q('EVDATE').mandatory, true);
  assert.equal(q('EVPLACE').type, 'multitext');

  // Rodzaj szkody steruje grupami, a odpowiedzi — pytaniami o sprawcę, policję i świadków.
  assert.equal(q('MOTORTYPE').group.relevance, 'CLAIMTYPE.NAOK == 1');
  assert.equal(q('PROPTYPE').group.relevance, 'CLAIMTYPE.NAOK == 2');
  assert.equal(q('FAULT').relevance, 'MOTORTYPE.NAOK == 1');
  assert.equal(q('OTHERVEH').relevance, 'MOTORTYPE.NAOK == 1');
  assert.equal(q('PROPTHIRDDATA').relevance, 'PROPTHIRD.NAOK == 1');
  assert.match(q('POLICEREF').relevance, /POLICE\.NAOK == 1/);
  assert.equal(q('WITNESSDATA').relevance, 'WITNESS.NAOK == "Y"');

  // RODO: klauzula informacyjna, obowiązkowe potwierdzenia i dobrowolna zgoda marketingowa.
  assert.equal(q('GDPRINFO').type, 'info');
  assert.match(q('GDPRINFO').text.pl, /RODO/);
  assert.match(q('GDPRINFO').text.en, /GDPR/);
  for (const code of ['TRUTH', 'GDPR']) {
    assert.equal(q(code).type, 'checkbox');
    assert.equal(q(code).mandatory, true, `${code} jest obowiązkowe`);
  }
  assert.notEqual(q('MARKETING').mandatory, true, 'zgoda marketingowa jest dobrowolna');
});

test('wszystkie szablony z repozytorium są poprawne i mają komplet tłumaczeń', () => {
  const { templates, categories } = loadTemplates();
  assert.ok(templates.length >= 25);
  for (const def of templates) {
    assert.deepEqual(def.languages, ['pl', 'en'], def.id);
    assert.deepEqual(validateTemplate(def), [], def.id);
    assertWellFormed(buildLss(def));
    assert.ok(categories.some((c) => c.id === def.category), def.id);
    // Wyrażenia warunkowe mogą odwoływać się tylko do istniejących kodów pytań.
    const codes = new Set();
    for (const g of def.groups) for (const q of g.questions) {
      codes.add(q.code);
      for (const s of q.subquestions || []) codes.add(`${q.code}_${s.code}`);
    }
    const expressions = [];
    for (const g of def.groups) {
      if (g.relevance) expressions.push(g.relevance);
      for (const q of g.questions) {
        if (q.relevance) expressions.push(q.relevance);
        for (const s of q.subquestions || []) if (s.relevance) expressions.push(s.relevance);
        if (q.type === 'equation') expressions.push(...Object.values(q.text));
      }
    }
    for (const expr of expressions) {
      for (const [, ref] of expr.matchAll(/\b([A-Za-z][A-Za-z0-9_]*)\.NAOK\b/g)) {
        assert.ok(codes.has(ref), `${def.id}: wyrażenie „${expr.slice(0, 60)}” odwołuje się do nieistniejącego kodu ${ref}`);
      }
    }
  }
});

test('szablony mają unikalną kolejność (z niej powstaje SID) i używane kategorie', () => {
  const { templates, categories } = loadTemplates();
  const orders = templates.map((t) => t.order);
  assert.equal(new Set(orders).size, orders.length, 'pole order (SID = 100000 + order) jest unikalne');
  for (const c of categories) {
    assert.ok(templates.some((t) => t.category === c.id), `kategoria ${c.id} ma co najmniej jeden szablon`);
  }
});

test('każdy szablon i każda kategoria ma niemiecki opis na stronie', async () => {
  const { TEMPLATES_DE, CATEGORIES_DE } = await import('../../site-src/pages/data.de.mjs');
  const { templates, categories } = loadTemplates();
  for (const t of templates) {
    assert.ok(TEMPLATES_DE[t.id]?.title?.trim(), `${t.id}: brak TEMPLATES_DE.title`);
    assert.ok(TEMPLATES_DE[t.id]?.summary?.trim(), `${t.id}: brak TEMPLATES_DE.summary`);
  }
  for (const c of categories) assert.ok(CATEGORIES_DE[c.id], `${c.id}: brak CATEGORIES_DE`);
  for (const id of Object.keys(TEMPLATES_DE)) assert.ok(templates.some((t) => t.id === id), `TEMPLATES_DE.${id}: nie ma takiego szablonu`);
});
