// Ankieta testowa: wszystkie obsługiwane typy, kilka obrazów na stronie, filtr tablicy, losowanie, listy rozwijane.
import { buildLss, normalizeTemplate } from '../../../../survey-templates/lib/lss.mjs';

const both = (text) => [text, `${text} EN`];
const subs = (list) => list.map(([code, text]) => ({ code, text: both(text) }));
const two = [{ code: 'A1', text: both('Jeden') }, { code: 'A2', text: both('Dwa') }];
export const sample = (points, extra = {}) => JSON.stringify({ v: 1, image: 'sample:watch', advance: 'button', alt: { pl: 'Zegarek', en: 'Watch' }, points, ...extra });

export function fixture({ hostile = false } = {}) {
  const q = (code, subquestions, more = {}) => ({ code, type: 'array', text: both(`Pytanie ${code}`), subquestions, options: two, ...more });
  const def = normalizeTemplate({
    id: 'image-rating-test', languages: ['pl', 'en'], title: both('Test oceny obrazu'), welcome: both('Start'), end: both('Koniec'),
    settings: { shownoanswer: 'Y' },
    groups: [
      { title: both('Strona 1'), questions: [
        q('QF', subs([['PASEK', 'Pasek z bardzo długą nazwą, która musi się zawinąć: skóra licowa barwiona roślinnie'], ['KLAMRA', 'Klamra'], ['TARCZA', 'Tarcza|Prawy opis']]), {
          options: [['L1', 'Zupełnie mi się nie podoba, zdecydowanie do zmiany'], ['L2', 'Neutralnie'], ['L3', 'Podoba mi się']].map(([code, text]) => ({ code, text: both(text) })),
          ...(hostile ? { attributes: { lcir_config: hostile } } : {}) }),
        q('QA', subs([['1', 'Raz'], ['2', 'Dwa'], ['3', 'Trzy'], ['4', 'Cztery']]), { mandatory: true,
          attributes: { lcir_config: sample({ 1: { x: 40, y: 60 }, 2: { x: 41, y: 61 }, 3: { x: 0, y: 100 } }, { advance: 'auto' }), random_order: 1 } }),
      ] },
      { title: both('Strona 2'), questions: [
        { code: 'PICK', type: 'checkbox', text: both('Co widzisz?'), subquestions: subs([['A', 'Alfa'], ['B', 'Beta'], ['C', 'Gamma']]) },
        q('QB', subs([['A', 'Alfa'], ['B', 'Beta'], ['C', 'Gamma']]), { attributes: { array_filter: 'PICK', lcir_config: sample({ A: { x: 20, y: 20 }, B: { x: 50, y: 50 }, C: { x: 80, y: 80 } }) } }),
        q('QC', subs([['A', 'Alfa'], ['B', 'Beta']]), { attributes: { lcir_config: sample({ A: { x: 20, y: 20 } }) } }),
        q('QE', subs([['A', 'Alfa'], ['B', 'Beta']]), { attributes: { lcir_config: sample({ A: { x: 20, y: 20 }, GONE: { x: 1, y: 1 } }) } }),
      ] },
      { title: both('Strona 3'), questions: [q('QD', subs([['A', 'Alfa']]), { attributes: { use_dropdown: 1, lcir_config: sample({ A: { x: 20, y: 20 } }) } })] },
    ],
  });
  // Generator zna tylko tablicę z etykietami; pozostałe typy ustawiamy w gotowym XML (pytanie i jego podpytania).
  let xml = buildLss(def);
  for (const [code, type] of [['QA', 'A'], ['QB', 'B'], ['QC', 'C'], ['QE', 'E']]) {
    const rows = xml.match(/ {3}<row>[\s\S]*?<\/row>/g);
    const parent = rows.find((r) => r.includes(`<title><![CDATA[${code}]]>`)).match(/<qid><!\[CDATA\[(\d+)/)[1];
    for (const row of rows) {
      if (!row.includes('<title>') || !(row.includes(`<qid><![CDATA[${parent}]]>`) || row.includes(`<parent_qid><![CDATA[${parent}]]>`))) continue;
      xml = xml.replace(row, row.replace(/<type><!\[CDATA\[F\]\]>/, `<type><![CDATA[${type}]]>`));
    }
  }
  return xml;
}

/** Nazwa elementu zmienia się na tej samej stronie (ExpressionScript), a pytanie jest obowiązkowe „miękko”. */
export function liveFixture() {
  const def = normalizeTemplate({
    id: 'image-rating-live', languages: ['pl', 'en'], title: both('Test treści na żywo'), welcome: both('Start'), end: both('Koniec'),
    groups: [{ title: both('Strona'), questions: [
      { code: 'COLOR', type: 'radio', text: both('Kolor?'), options: [{ code: 'A1', text: both('Czerwony') }, { code: 'A2', text: both('Zielony') }] },
      { code: 'QT', type: 'array', mandatory: true, text: both('Oceń'), subquestions: subs([['A', 'Pasek: {COLOR.shown}'], ['B', 'Tarcza']]), options: two,
        attributes: { lcir_config: sample({ A: { x: 20, y: 20 }, B: { x: 60, y: 60 } }) } },
    ] }],
  });
  const xml = buildLss(def);
  const row = xml.match(/ {3}<row>[\s\S]*?<\/row>/g).find((r) => r.includes('<title><![CDATA[QT]]>'));
  return xml.replace(row, row.replace('<mandatory><![CDATA[Y]]>', '<mandatory><![CDATA[S]]>'));
}
