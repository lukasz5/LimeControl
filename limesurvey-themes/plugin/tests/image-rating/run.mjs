// Test integracyjny wtyczki na jednorazowej instancji LimeSurvey 6 albo 7. Opis zmiennych: lib.mjs, uruchomienie: README.md.
import { deflateRawSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import * as L from './lib.mjs';
import { fixture, sample, liveFixture } from './fixture.mjs';

let failed = 0; let passed = 0;
const check = (name, ok, detail) => { if (ok) passed += 1; else { failed += 1; console.log(`BŁĄD  ${name}${detail === undefined ? '' : ` → ${JSON.stringify(detail)}`}`); } };
const section = async (name, run) => { try { await run(); } catch (error) { failed += 1; console.log(`BŁĄD  ${name}: ${String(error.stack || error).slice(0, 700)}`); } };
const wait = (page, ms) => page.waitForTimeout(ms);

const browser = await L.launch();
const newPage = async (options = {}) => {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 }, ...options })).newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', (e) => check(`błąd JavaScriptu (${page.url()})`, false, e.message));
  page.on('request', (r) => { if (!r.url().startsWith(L.BASE) && !/^(data|blob|about|chrome)/.test(r.url())) check('żądanie zewnętrzne', false, r.url()); });
  return page;
};
const PHONE = { viewport: { width: 375, height: 760 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const widget = (page, qid) => page.locator(`#question${qid} .lcir`);
const qids = async (sid) => Object.fromEntries((await L.rpc('list_questions', sid)).filter((q) => String(q.parent_qid) === '0').map((q) => [q.title, Number(q.qid ?? q.id)]));
const configOf = async (qid) => { const r = await L.rpc('get_question_properties', qid, ['attributes']); return r.attributes?.lcir_config; };
const editorState = (page) => page.evaluate(() => JSON.parse(document.getElementById('ed-config').textContent));

const admin = await newPage();
await L.login(admin);

// ------------------------------------------------------------------ instalacja
await section('instalacja', async () => {
  const text = await L.install(admin, process.env.PLUGIN_ZIP);
  check('instalacja ZIP przez panel', /zainstalowana|zaktualizowana/i.test(text), text.slice(0, 200));
  check('wtyczka na liście', (await (await L.pluginRow(admin)).count()) === 1);
});

const exampleXml = readFileSync(new URL('./example/ocena-zegarka.lss', import.meta.url));
const exampleSid = await L.importSurvey(exampleXml);
const testSid = await L.importSurvey(fixture());
const Q = await qids(testSid);

// ------------------------------------------------------------------ menu i edytor
await section('edytor', async () => {
  const page = admin;
  await page.goto(`${L.BASE}/index.php/surveyAdministration/rendersidemenulink/subaction/generalsettings?surveyid=${testSid}`); // w LimeSurvey 7 menu „Narzędzia” jest na stronach ustawień
  check('pozycja w menu ankiety', (await page.locator('a[href*="LimeControlImageRating"]').count()) > 0);
  await page.goto(L.editorUrl(testSid, Q.QF));
  check('język panelu', (await page.locator('h1').innerText()) === 'Ocena elementów na zdjęciu');
  const options = await page.locator('#ed-question option').allInnerTexts();
  check('lista pytań tablicowych', options.length === 6, options);
  // Zły plik, potem prawidłowy (wgrywany przez formularz).
  const jpg = readFileSync(new URL('../../LimeControlImageRating/assets/sample-watch.jpg', import.meta.url));
  await page.setInputFiles('#ed-file', { name: 'zly.png', mimeType: 'image/png', buffer: Buffer.from('<svg/>') });
  await page.locator('.ed-toast-error').waitFor();
  check('komunikat o złym pliku', /JPG ani PNG/.test(await page.locator('#ed-status').innerText()));
  await page.setInputFiles('#ed-file', { name: 'Mój zegarek.jpg', mimeType: 'image/jpeg', buffer: jpg });
  const stage = page.locator('.ed-stage');
  await stage.waitFor();
  const box = await stage.boundingBox();
  const click = (x, y) => page.mouse.click(box.x + box.width * x, box.y + box.height * y);
  await click(0.3, 0.4);
  check('po kliknięciu wybiera następny element', /Klamra/.test(await page.locator('.ed-prompt').innerText()));
  await click(0.7, 0.2);
  check('dwa punkty', (await page.locator('.ed-pin').count()) === 2);
  // Przeciąganie.
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.4);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.5, { steps: 5 });
  await page.mouse.up();
  const value = async (i, axis) => Number(await page.locator(`#ed-${axis}-${i}`).inputValue());
  check('przeciąganie punktu', Math.abs(await value(0, 'x') - 40) < 0.6 && Math.abs(await value(0, 'y') - 50) < 0.6, [await value(0, 'x'), await value(0, 'y')]);
  // Klawiatura i pola liczbowe.
  await page.locator('.ed-pin').first().focus();
  const before = await value(0, 'x');
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('Shift+ArrowDown');
  check('przesuwanie strzałkami', Math.abs(await value(0, 'x') - before - 0.5) < 0.11 && Math.abs(await value(0, 'y') - 55) < 0.7, [await value(0, 'x'), await value(0, 'y')]);
  await page.locator('#ed-x-1').fill('250');
  await page.locator('#ed-x-1').blur();
  check('pole X ogranicza do 100', (await value(1, 'x')) === 100);
  await page.locator('#ed-x-1').fill('70');
  // Dodanie i usunięcie punktu bez myszy.
  await page.getByRole('button', { name: /Dodaj punkt na środku/ }).focus();
  await page.keyboard.press('Enter');
  check('punkt dodany z klawiatury', (await page.locator('.ed-pin').count()) === 3);
  await page.keyboard.press('Delete');
  check('punkt usunięty z klawiatury', (await page.locator('.ed-pin').count()) === 2);
  await page.locator('#ed-alt-pl').fill('Zegarek na jasnym tle');
  await wait(page, 500);
  check('podgląd na żywo', (await page.locator('.ed-frame .lcir-pin').count()) === 2);
  await page.locator('#ed-save').click();
  await page.waitForFunction(() => document.getElementById('ed-status').textContent.startsWith('Zapisano'));
  check('brakujący opis EN zgłoszony', /Angielski/.test(await page.locator('#ed-status').innerText()));
  const stored = JSON.parse(await configOf(Q.QF));
  check('zapis: sama nazwa pliku i kody', /^m-j-zegarek-[0-9a-f]{8}\.jpg$/.test(stored.image) && Object.keys(stored.points).join() === 'PASEK,KLAMRA' && !JSON.stringify(stored).includes(String(testSid)), stored);
  await page.reload();
  check('odczyt po odświeżeniu', (await page.locator('.ed-pin').count()) === 2 && (await value(0, 'y')) === stored.points.PASEK.y);
  // Pytanie z listami rozwijanymi.
  await page.locator('#ed-question').selectOption(String(Q.QD));
  check('listy rozwijane: wyjaśnienie', /Użyj rozwijanych pól/.test(await page.locator('.ed-note-warn').innerText()));
});

// ------------------------------------------------------------------ bezpieczeństwo
await section('bezpieczeństwo', async () => {
  const page = admin;
  await page.goto(L.editorUrl(testSid, Q.QF));
  const C = await editorState(page);
  const rev = C.questions.find((q) => q.qid === Q.QF).rev;
  const base = JSON.parse(await configOf(Q.QF));
  const url = (u) => new URL(u, L.BASE).href;
  const token = { [C.csrf.name]: C.csrf.token };
  const post = async (request, u, form, multipart) => { const r = await request.post(url(u), multipart ? { multipart: form } : { form }); let body = {}; try { body = await r.json(); } catch { /* strona HTML */ } return { status: r.status(), body }; };
  const save = (config, more = {}) => post(page.request, C.urls.save, { ...token, qid: String(Q.QF), expected: rev, config: typeof config === 'string' ? config : JSON.stringify(config), ...more });
  const reject = async (name, promise) => { const r = await promise; check(`odrzucone: ${name}`, r.status >= 400 && r.body.ok !== true, r); };
  const samples = [
    ['ścieżka w nazwie obrazu', { ...base, image: '../../../application/config/config.php' }], ['ukośnik', { ...base, image: 'a/b.jpg' }], ['adres URL', { ...base, image: 'https://example.com/a.jpg' }],
    ['SVG', { ...base, image: 'a.svg' }], ['podwójna kropka', { ...base, image: 'a..jpg' }], ['nieistniejący plik', { ...base, image: 'nie-ma.jpg' }], ['znak nowej linii', { ...base, image: 'a.jpg\n' }],
    ['kod podpytania z HTML', { ...base, points: { '<img src=x>': { x: 1, y: 1 } } }], ['punkt poza obrazem', { ...base, points: { PASEK: { x: 101, y: 1 } } }],
    ['punkt jako tekst', { ...base, points: { PASEK: { x: '10', y: 1 } } }], ['punkt bez Y', { ...base, points: { PASEK: { x: 10 } } }], ['zły tryb', { ...base, advance: 'x' }], ['zła wersja', { ...base, v: 2 }],
    ['nie JSON', '{'], ['za długi', JSON.stringify({ ...base, alt: { pl: 'x'.repeat(70000) } })],
  ];
  for (const [name, config] of samples) await reject(name, save(config));
  await reject('nieaktualna wersja', save(base, { expected: 'x' }));
  await reject('brak tokenu CSRF', post(page.request, C.urls.save, { qid: String(Q.QF), expected: rev, config: JSON.stringify(base) }));
  await reject('pytanie z innej ankiety', save(base, { qid: String((await qids(exampleSid)).LOOK), expected: '' }));
  await reject('pytanie innego typu', save(base, { qid: String(Q.PICK), expected: '' }));
  await reject('zapis metodą GET', page.request.get(url(C.urls.save)).then(async (r) => ({ status: r.status(), body: {} })));
  check('konfiguracja bez zmian po odrzuconych próbach', (await configOf(Q.QF)) === JSON.stringify(base).replace(/'/g, '\\u0027'), await configOf(Q.QF));

  const jpg = readFileSync(new URL('../../LimeControlImageRating/assets/sample-watch.jpg', import.meta.url));
  const upload = (name, buffer, request = page.request) => post(request, C.urls.upload, { ...token, image: { name, mimeType: 'image/jpeg', buffer } }, true);
  await reject('wgranie SVG', upload('a.svg', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>')));
  await reject('PHP jako JPG', upload('a.jpg', Buffer.from('<?php phpinfo();')));
  await reject('JPG z rozszerzeniem PHP', upload('a.php', jpg));
  await reject('JPG z rozszerzeniem PNG', upload('a.png', jpg));
  await reject('plik powyżej 5 MB', upload('a.jpg', Buffer.concat([jpg, Buffer.alloc(5300000)])));
  // PNG 9000×9000 w kilku kilobajtach (bomba dekompresyjna): odrzucony po samych wymiarach.
  const bomb = Buffer.concat([Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex'), Buffer.from('000023280000232808020000000000000000', 'hex'), deflateRawSync(Buffer.alloc(100))]);
  await reject('ogromne wymiary', upload('b.png', bomb));
  const poly = await upload('../../../../evil.php.jpg', Buffer.concat([jpg, Buffer.from('<?php echo "PAYLOAD-7731"; ?>')]));
  check('plik wieloformatowy: bezpieczna nazwa', poly.body.ok && /^evil-php-[0-9a-f]{8}\.jpg$/.test(poly.body.image.name), poly);
  if (poly.body.ok) check('plik wieloformatowy: dopisana treść usunięta', !Buffer.from(await (await page.request.get(url(poly.body.image.src))).body()).includes('PAYLOAD-7731'));

  // Gość i konto bez praw do ankiety.
  const guest = await newPage();
  await guest.goto(L.editorUrl(testSid));
  check('gość: logowanie zamiast edytora', /authentication/.test(guest.url()), guest.url());
  await reject('gość: zapis', post(guest.request, C.urls.save, { qid: String(Q.QF), expected: rev, config: JSON.stringify(base) }));
  const name = `lcir${Date.now()}`; const password = `Lcir-${Math.random().toString(36).slice(2)}-A1`;
  await page.goto(`${L.BASE}/index.php/admin/user/sa/personalsettings`);
  await page.request.post(`${L.BASE}/index.php/userManagement/applyedit`, { form: { ...await L.csrf(page), 'User[uid]': '', 'User[users_name]': name, 'User[full_name]': 'Test', 'User[email]': `${name}@example.invalid`, 'User[password]': password, password_repeat: password, preset_password: '1' } });
  const other = await newPage();
  await L.login(other, name, password);
  check('konto bez praw: zalogowane', !/authentication/.test(other.url()), other.url());
  check('konto bez praw: edytor 403', (await other.goto(L.editorUrl(testSid))).status() === 403);
  await other.goto(`${L.BASE}/index.php/admin/user/sa/personalsettings`);
  const own = await L.csrf(other).catch(() => ({}));
  check('konto bez praw: ma token CSRF', Object.keys(own).length === 1);
  const denied = await post(other.request, C.urls.save, { ...own, qid: String(Q.QF), expected: rev, config: JSON.stringify(base) });
  check('konto bez praw: zapis 403', denied.status === 403 && denied.body.code === 'err_permission', denied);
  const deniedUpload = await post(other.request, C.urls.upload, { ...own, image: { name: 'a.jpg', mimeType: 'image/jpeg', buffer: jpg } }, true);
  check('konto bez praw: wgranie 403', deniedUpload.status === 403 && deniedUpload.body.code === 'err_permission', deniedUpload);
  const deniedDetach = await post(other.request, C.urls.detach, { ...own, qid: String(Q.QF), expected: rev });
  check('konto bez praw: odłączenie 403', deniedDetach.status === 403 && deniedDetach.body.code === 'err_permission', deniedDetach);
});

await section('wrogi plik .lss', async () => {
  const attack = '"><img src=x onerror="window.pwned=1">';
  const cases = [
    ['tekst alternatywny z HTML', sample({ KLAMRA: { x: 50, y: 50 } }, { alt: { pl: attack } }), true],
    ['ścieżka do konfiguracji', sample({}, { image: '../../../application/config/config.php' }), false],
    ['zamknięcie elementu script', '</script><script>window.pwned=1</script>', false],
    ['punkty jako tekst', sample({ KLAMRA: { x: '50', y: attack } }), false],
  ];
  for (const [name, config, shown] of cases) {
    const sid = await L.importSurvey(fixture({ hostile: config }));
    await L.activate(sid);
    const q = await qids(sid);
    const page = await newPage();
    await page.goto(L.surveyUrl(sid)); await L.next(page); await wait(page, 300);
    check(`${name}: skrypt się nie wykonał`, !(await page.evaluate(() => window.pwned)));
    check(`${name}: ${shown ? 'obraz' : 'zwykła tabela'}`, (await widget(page, q.QF).count()) === (shown ? 1 : 0) && (shown || await page.locator(`#question${q.QF} table`).isVisible()));
    if (shown) check(`${name}: opis jako tekst`, (await widget(page, q.QF).locator('.lcir-image').getAttribute('alt')) === attack);
    await admin.goto(L.editorUrl(sid, q.QF)); await wait(admin, 300);
    check(`${name}: edytor działa`, !(await admin.evaluate(() => window.pwned)) && (await admin.locator('#ed-question').count()) === 1);
    await page.context().close();
    await L.rpc('delete_survey', sid);
  }
});

// ------------------------------------------------------------------ respondent
await L.activate(testSid);
await section('respondent: komputer, mysz i klawiatura', async () => {
  const page = await newPage();
  await page.goto(L.surveyUrl(testSid)); await L.next(page); await wait(page, 400);
  const f = widget(page, Q.QF); const a = widget(page, Q.QA);
  check('dwa obrazy na stronie', (await page.locator('.lcir').count()) === 2);
  check('natywna tabela ukryta', !(await page.locator(`#question${Q.QF} table`).isVisible()));
  const ids = await page.evaluate(() => { const all = [...document.querySelectorAll('.lcir [id], .lcir[id]')].map((n) => n.id); return all.length - new Set(all).size; });
  check('unikalne identyfikatory', ids === 0);
  check('kolumna „Brak odpowiedzi”', (await f.locator('.lcir-option-none').innerText()).trim() === 'Brak odpowiedzi');
  check('opis dwubiegunowy', /Tarcza – Prawy opis/.test(await f.locator('.lcir-row').nth(2).innerText()), await f.locator('.lcir-row').nth(2).innerText());
  check('nazwa punktu dla czytnika', /^2\. Klamra, bez oceny$/.test(await f.locator('.lcir-pin').nth(1).getAttribute('aria-label')));
  // Mysz.
  await f.locator('.lcir-pin').nth(1).click();
  await f.locator('.lcir-option').nth(2).click();
  check('ocena widoczna na punkcie', (await f.locator('.lcir-pin').nth(1).locator('.lcir-badge').innerText()) === 'Podoba mi się' && /ocena: Podoba mi się/.test(await f.locator('.lcir-pin').nth(1).getAttribute('aria-label')));
  check('postęp', (await f.locator('.lcir-progress-text').innerText()) === 'Oceniono 1 z 3');
  check('komunikat dla czytnika', /Klamra: Podoba mi się\. Oceniono 1 z 3\./.test(await f.locator('[role=status]').innerText()));
  // Zmiana odpowiedzi i „Brak odpowiedzi”.
  await f.locator('.lcir-option').nth(0).click();
  await f.locator('.lcir-option-none').click();
  check('„Brak odpowiedzi” nie jest oceną', (await f.locator('.lcir-progress-text').innerText()) === 'Oceniono 0 z 3');
  // Klawiatura: punkt → skala → strzałki → Escape.
  await f.locator('.lcir-pin').nth(0).click(); await f.locator('.lcir-option-none').click();
  await f.locator('.lcir-pin').nth(0).focus(); await page.keyboard.press('Enter');
  check('fokus w skali', await f.locator('.lcir-panel').evaluate((n) => n.contains(document.activeElement)));
  await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp'); // od „Brak odpowiedzi” w górę: L3, L2
  await page.keyboard.press('Escape');
  check('Escape wraca do punktu', await f.locator('.lcir-pin').nth(0).evaluate((n) => n === document.activeElement));
  check('ocena z klawiatury', /ocena: Neutralnie/.test(await f.locator('.lcir-pin').nth(0).getAttribute('aria-label')), await f.locator('.lcir-pin').nth(0).getAttribute('aria-label'));
  // Element bez punktu: z listy.
  await f.locator('.lcir-row').nth(2).click(); await f.locator('.lcir-option').nth(0).click();
  check('element bez punktu oceniony z listy', (await f.locator('.lcir-progress-text').innerText()) === 'Oceniono 2 z 3');
  // Punkty bliskie i skrajne nie nachodzą na siebie.
  const gaps = await a.evaluate((root) => { const stage = root.querySelector('.lcir-stage').getBoundingClientRect(); const c = [...root.querySelectorAll('.lcir-pin')].map((p) => { const b = p.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2, b.left >= stage.left && b.bottom <= stage.bottom, b.width]; });
    let min = 1e9; c.forEach((p, i) => c.slice(i + 1).forEach((q) => { min = Math.min(min, Math.hypot(p[0] - q[0], p[1] - q[1])); })); return { min, inside: c.every((p) => p[2]), size: Math.min(...c.map((p) => p[3])), lines: root.querySelectorAll('.lcir-lines circle').length }; });
  check('odstęp punktów co najmniej 44 px', gaps.min >= 43.9 && gaps.inside && gaps.size >= 43.9 && gaps.lines === 3, gaps);
  // Losowa kolejność: punkt trafia do właściwego podpytania.
  const order = await a.locator('.lcir-row-name').allInnerTexts();
  check('kolejność jak w tabeli', JSON.stringify(order) === JSON.stringify((await page.locator(`#question${Q.QA} tr.answers-list th.answertext`).allTextContents()).map((s) => s.trim())), order);
  // Błąd pytania obowiązkowego.
  await a.locator('.lcir-pin', { hasText: String(order.indexOf('Raz') + 1) }).click();
  await a.locator('.lcir-scale .lcir-option').nth(3).click();
  await wait(page, 600);
  check('tryb auto otwiera następny element', (await a.locator('.lcir-name').innerText()) !== 'Raz');
  await L.next(page); await wait(page, 900);
  const close = page.locator('.modal.show [data-bs-dismiss=modal]').last(); if (await close.count()) await close.click();
  await wait(page, 1500);
  check('błąd: nieocenione elementy oznaczone', (await a.locator('.lcir-row.lcir-missing').count()) === 3 && (await a.locator('.lcir-pin.lcir-missing').count()) === 2, [await a.locator('.lcir-row.lcir-missing').count(), await a.locator('.lcir-pin.lcir-missing').count()]);
  check('błąd: panel otwarty na nieocenionym', await a.locator('.lcir-error').isVisible());
  check('błąd: fokus przy pytaniu', await page.evaluate((q) => { const n = document.activeElement; return n !== document.body && !!n.closest(`#question${q}`); }, Q.QA), await page.evaluate(() => document.activeElement.outerHTML.slice(0, 120)));
  check('odpowiedzi zachowane po błędzie', (await f.locator('.lcir-progress-text').innerText()) === 'Oceniono 2 z 3' && (await a.locator('.lcir-progress-text').innerText()) === 'Oceniono 1 z 4');
  const given = {}; // nazwa elementu → ocena, którą zobaczył respondent (LimeSurvey może po błędzie wylosować kolejność od nowa)
  for (let i = 0; i < 4; i += 1) { await a.locator('.lcir-row').nth(i).click(); given[await a.locator('.lcir-name').innerText()] = String(i + 1); await a.locator('.lcir-scale .lcir-option').nth(i).click(); await wait(page, 480); }
  check('wszystko ocenione', await a.locator('.lcir-done').isVisible() && (await a.locator('.lcir-missing').count()) === 0);
  await L.next(page); await wait(page, 400);
  // Powrót.
  await Promise.all([page.waitForNavigation(), page.locator('#ls-button-previous').click()]); await wait(page, 400);
  check('powrót przywraca oceny', (await widget(page, Q.QF).locator('.lcir-progress-text').innerText()) === 'Oceniono 2 z 3' && (await widget(page, Q.QA).locator('.lcir-done').isVisible()));
  await L.next(page); await wait(page, 400);
  // Filtr tablicy, 10 punktów, tak/nie, wzrost/spadek.
  const b = widget(page, Q.QB);
  check('filtr: na początku nic', !(await b.isVisible()));
  const box = (i) => page.locator(`#question${Q.PICK} input[type=checkbox]`).nth(i);
  await box(0).evaluate((n) => n.click()); await box(2).evaluate((n) => n.click()); await wait(page, 500);
  check('filtr: tylko wybrane elementy', (await b.locator('.lcir-row-name').allInnerTexts()).join() === 'Alfa,Gamma' && (await b.locator('.lcir-pin').count()) === 2, await b.locator('.lcir-row-name').allInnerTexts());
  check('skala 10 punktów', (await b.locator('.lcir-scale .lcir-option').count()) === 10);
  await b.locator('.lcir-scale .lcir-option').nth(9).click();
  await widget(page, Q.QC).locator('.lcir-scale .lcir-option').nth(0).click();
  await widget(page, Q.QE).locator('.lcir-scale .lcir-option').nth(2).click();
  // Zmiana w natywnej tabeli odświeża obraz (jedno źródło prawdy).
  await widget(page, Q.QC).locator('.lcir-switch').click();
  const table = page.locator(`#question${Q.QC} table`);
  check('widok tabeli na żądanie', await table.isVisible());
  await table.locator('tr.answers-list').nth(1).locator('input[type=radio]').nth(0).evaluate((n) => n.click());
  await widget(page, Q.QC).locator('.lcir-switch').click();
  check('zmiana w tabeli widoczna na obrazie', (await widget(page, Q.QC).locator('.lcir-progress-text').innerText()) === 'Oceniono 2 z 2');
  await L.next(page); await wait(page, 300);
  check('listy rozwijane: zwykłe pytanie', (await page.locator('.lcir').count()) === 0 && (await page.locator(`#question${Q.QD} select`).count()) === 1);
  await L.next(page);
  const [r] = (await L.responses(testSid)).slice(-1);
  const got = Object.fromEntries(Object.entries(r).filter(([k]) => /^Q[A-F]\[/.test(k)));
  const expected = { 'QF[PASEK]': 'L2', 'QF[KLAMRA]': '', 'QF[TARCZA]': 'L1', 'QB[A]': '10', 'QB[C]': '10' };
  check('zapis F', got['QF[PASEK]'] === 'L2' && !got['QF[KLAMRA]'] && got['QF[TARCZA]'] === 'L1', got);
  check('zapis A (losowa kolejność)', Object.keys(given).length === 4 && Object.entries(given).every(([name, value]) => String(got[`QA[${{ Raz: 1, Dwa: 2, Trzy: 3, Cztery: 4 }[name]}]`]) === value), { given, got });
  check('zapis B z filtrem', String(got['QB[A]']) === expected['QB[A]'] && !got['QB[B]'] && !got['QB[C]'], got);
  check('zapis C i E', got['QC[A]'] === 'Y' && got['QC[B]'] === 'Y' && got['QE[A]'] === 'D', got);
  check('nic nadmiarowego w odpowiedzi', !Object.keys(r).some((k) => /lcir/i.test(k)));
  await page.context().close();
});

await L.activate(exampleSid);
await section('respondent: telefon, dotyk, przykład', async () => {
  for (const width of [375, 320]) {
    const page = await newPage({ ...PHONE, viewport: { width, height: 700 } });
    await page.goto(L.surveyUrl(exampleSid, width === 375 ? 'en' : 'de')); await L.next(page); await wait(page, 400);
    const w = page.locator('.lcir');
    check(`${width}px: przykład działa od razu po imporcie`, (await w.locator('.lcir-pin').count()) === 5 && await w.locator('.lcir-image').evaluate((n) => n.naturalWidth > 0));
    check(`${width}px: język`, (await w.locator('.lcir-progress-text').innerText()) === (width === 375 ? '0 of 6 rated' : '0 von 6 bewertet') && /wristwatch|Armbanduhr/.test(await w.locator('.lcir-image').getAttribute('alt')));
    check(`${width}px: bez przewijania w poziomie`, await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), await page.evaluate(() => document.documentElement.scrollWidth));
    const order = await w.evaluate((n) => { const y = (s) => n.querySelector(s).getBoundingClientRect().top; return y('.lcir-stage') < y('.lcir-panel') && y('.lcir-panel') < y('.lcir-list'); });
    check(`${width}px: panel pod obrazem`, order);
    const small = await w.evaluate((n) => [...n.querySelectorAll('button, .lcir-option')].filter((e) => e.offsetParent && (e.getBoundingClientRect().width < 43.9 || e.getBoundingClientRect().height < 43.9)).map((e) => e.className));
    check(`${width}px: cele dotyku co najmniej 44 px`, small.length === 0, small);
    await w.locator('.lcir-pin').nth(2).tap(); await wait(page, 700);
    check(`${width}px: panel widoczny po dotknięciu`, await w.locator('.lcir-panel').evaluate((n) => { const b = n.getBoundingClientRect(); return b.top >= 0 && b.bottom <= window.innerHeight + 1; }), await w.locator('.lcir-panel').evaluate((n) => { const b = n.getBoundingClientRect(); return [b.top, b.bottom, window.innerHeight]; }));
    for (let i = 0; i < 6; i += 1) { await w.locator('.lcir-row').nth(i).tap(); await w.locator('.lcir-option').nth(i % 5).tap(); }
    await L.next(page); await L.next(page);
    const r = (await L.responses(exampleSid)).slice(-1)[0];
    check(`${width}px: zapis odpowiedzi`, ['DIAL', 'BEZEL', 'CROWN', 'STRAP', 'BUCKLE', 'WHOLE'].map((c) => r[`LOOK[${c}]`]).join('') === '123451', r);
    await page.context().close();
  }
});

await section('zwykła tabela, gdy coś nie działa', async () => {
  const noJs = await newPage({ javaScriptEnabled: false });
  await noJs.goto(L.surveyUrl(exampleSid));
  await noJs.locator(L.NEXT).first().click(); await noJs.waitForLoadState();
  check('bez JavaScriptu: tabela', (await noJs.locator('table input[type=radio]').count()) >= 30 && (await noJs.locator('.lcir').count()) === 0);
  const noImage = await newPage();
  await noImage.route('**/sample-watch.jpg*', (route) => route.abort());
  await noImage.goto(L.surveyUrl(exampleSid)); await L.next(noImage); await wait(noImage, 500);
  check('obraz się nie wczytał: tabela', (await noImage.locator('.lcir').count()) === 0 && await noImage.locator('table').first().isVisible());
  const noScript = await newPage();
  await noScript.route('**/image-rating.js*', (route) => route.abort());
  await noScript.goto(L.surveyUrl(exampleSid)); await L.next(noScript); await wait(noScript, 2900);
  check('skrypt się nie wczytał: tabela', await noScript.locator('table').first().evaluate((n) => getComputedStyle(n).visibility === 'visible'));
  await L.togglePlugin(admin, 'deactivate');
  try {
    const off = await newPage();
    await off.goto(L.surveyUrl(exampleSid)); await L.next(off); await wait(off, 300);
    check('wtyczka wyłączona: tabela', (await off.locator('.lcir, .lcir-question').count()) === 0 && await off.locator('table').first().isVisible());
    for (const row of await off.locator('table tr.answers-list').all()) await row.locator('input[type=radio]').nth(4).evaluate((n) => n.click());
    await L.next(off); await L.next(off);
    check('wtyczka wyłączona: zapis', (await L.responses(exampleSid)).slice(-1)[0]['LOOK[DIAL]'] === '5');
    check('wtyczka wyłączona: konfiguracja zostaje', !!(await L.rpc('export_responses', exampleSid, 'json')));
  } finally { await L.togglePlugin(admin, 'activate'); }
});

// ------------------------------------------------------------------ kopia, eksport i import, edycja pytania
await section('kopia i eksport', async () => {
  const original = JSON.parse(await configOf(Q.QF));
  // Zapis pytania w edytorze LimeSurvey nie może zgubić konfiguracji (na nieaktywnej kopii).
  const copy = await L.rpc('copy_survey', testSid, 'Kopia');
  const copySid = Number(copy.newsid);
  const cq = await qids(copySid);
  check('kopia: nowe numery, ta sama konfiguracja', cq.QF !== Q.QF && JSON.stringify(JSON.parse(await configOf(cq.QF))) === JSON.stringify(original));
  await admin.goto(L.editorUrl(copySid, cq.QF)); await wait(admin, 300);
  const state = (await editorState(admin)).questions.find((q) => q.qid === cq.QF);
  console.log(`INFO  kopia ankiety przez RPC ${state.image ? 'zawiera' : 'nie zawiera'} plik obrazu`);
  if (!state.image) check('kopia bez pliku: edytor to wyjaśnia', /Brakuje pliku obrazu/.test(await admin.locator('.ed-note-warn').innerText()));
  // Oba klasyczne ekrany pytania muszą się otworzyć, a zapis nie może zgubić ani zmienić konfiguracji.
  for (const code of ['QA', 'QF']) {
    const response = await admin.goto(`${L.BASE}/index.php/questionAdministration/edit/questionId/${cq[code]}`);
    check(`edytor pytania ${code} otwiera się`, response.status() === 200, response.status());
    const save = admin.locator('#save-button-create-question').first();
    await save.waitFor({ state: 'attached' }); await wait(admin, 1500);
    check(`edytor pytania ${code}: atrybut ukryty`, (await admin.locator('[name*="lcir_config"]').count()) === 1 && !(await admin.locator('[name*="lcir_config"]').isVisible()));
    const beforeSave = await configOf(cq[code]);
    await Promise.all([admin.waitForResponse((r) => /saveQuestionData/i.test(r.url()), { timeout: 20000 }), save.evaluate((n) => n.click())]); await wait(admin, 1500);
    check(`zapis pytania ${code} zachowuje konfigurację`, !!beforeSave && (await configOf(cq[code])) === beforeSave, await configOf(cq[code]));
  }

  // Kopia przez panel z zaznaczonym „Kopiuj pliki zasobów” (domyślnie): obraz trafia do nowej ankiety.
  const listed = async () => (await L.rpc('list_surveys')).map((x) => Number(x.sid));
  const known = await listed();
  await admin.goto(`${L.BASE}/index.php/admin/user/sa/personalsettings`);
  await admin.request.post(`${L.BASE}/index.php/surveyAdministration/copy`, { form: { ...await L.csrf(admin), action: 'copysurvey', copysurveylist: String(testSid), copysurveyname: 'Kopia z panelu', copysurveytranslinksfields: '1', surveyIdToCopy: String(testSid), copyResourcesAndLinks: '1' } });
  const panelSid = (await listed()).find((id) => !known.includes(id));
  check('kopia z panelu utworzona', !!panelSid);
  if (panelSid) {
    await admin.goto(L.editorUrl(panelSid, (await qids(panelSid)).QF));
    const q = (await editorState(admin)).questions.find((x) => x.code === 'QF');
    check('kopia z panelu: obraz i punkty działają', !!q.image && q.image.src.includes(`/${panelSid}/`) && JSON.stringify(q.config.points) === JSON.stringify(original.points), q.image);
    await L.rpc('delete_survey', panelSid);
  }

  const xml = await (await admin.request.get(`${L.BASE}/index.php/admin/export/sa/survey/action/exportstructurexml/surveyid/${testSid}`)).body();
  check('eksport .lss zawiera konfigurację', xml.includes('lcir_config'));
  const importedSid = await L.importSurvey(xml);
  const iq = await qids(importedSid);
  check('import .lss: konfiguracja i punkty', JSON.stringify(JSON.parse(await configOf(iq.QF))) === JSON.stringify(original) && iq.QF !== Q.QF);
  await L.activate(importedSid);
  const page = await newPage();
  await page.goto(L.surveyUrl(importedSid)); await L.next(page); await wait(page, 400);
  check('import .lss: brak pliku = zwykła tabela, przykład działa', (await widget(page, iq.QF).count()) === 0 && await page.locator(`#question${iq.QF} table`).isVisible() && (await widget(page, iq.QA).locator('.lcir-pin').count()) === 3);
  // Ponowne wgranie obrazu: punkty zostają.
  await admin.goto(L.editorUrl(importedSid, iq.QF));
  check('import .lss: edytor prosi o obraz', /Brakuje pliku obrazu/.test(await admin.locator('.ed-note-warn').innerText()));
  await admin.setInputFiles('#ed-file', { name: 'nowy.jpg', mimeType: 'image/jpeg', buffer: readFileSync(new URL('../../LimeControlImageRating/assets/sample-watch.jpg', import.meta.url)) });
  await admin.locator('.ed-pin').first().waitFor();
  check('ponowne wgranie: punkty zachowane', (await admin.locator('.ed-pin').count()) === 2);
  await admin.locator('#ed-save').click(); await admin.waitForFunction(() => document.getElementById('ed-status').textContent.startsWith('Zapisano'));
  await page.goto(L.surveyUrl(importedSid)); await L.next(page); await wait(page, 400);
  check('ponowne wgranie: obraz w aktywnej ankiecie', (await widget(page, iq.QF).locator('.lcir-pin').count()) === 2);
  admin.once('dialog', (d) => d.accept());
  await admin.locator('#ed-detach').click(); await admin.waitForFunction(() => /odłączony/.test(document.getElementById('ed-status').textContent));
  check('odłączenie usuwa konfigurację', !(await configOf(iq.QF)));
  await admin.goto(L.editorUrl(copySid, cq.QD));
  check('listy rozwijane: jest co odłączyć', !!(await configOf(cq.QD)));
  admin.once('dialog', (d) => d.accept());
  await admin.locator('#ed-detach').click(); await wait(admin, 1200);
  check('listy rozwijane: odłączenie usuwa konfigurację', !(await configOf(cq.QD)), await admin.locator('#ed-status').innerText());
  await L.rpc('delete_survey', copySid); await L.rpc('delete_survey', importedSid);
});

// ------------------------------------------------------------------ wolne łącze, treść na żywo, pytanie „miękko” obowiązkowe
await section('wolne łącze', async () => {
  const page = await newPage();
  await L.login(page);
  await page.goto(L.editorUrl(testSid, Q.QC));
  for (const kind of ['save', 'upload']) await page.route((u) => u.searchParams.get('function') === kind, async (route) => { await wait(page, 900); await route.continue(); });
  const select = page.locator('#ed-question');
  await page.locator('#ed-x-0').fill('33'); await page.locator('#ed-save').click();
  check('zapis w toku: pytania nie można zmienić', await select.isDisabled());
  await page.waitForFunction(() => document.getElementById('ed-status').textContent.startsWith('Zapisano'));
  await page.waitForFunction(() => !document.getElementById('ed-question').disabled);
  await select.selectOption(String(Q.QE));
  check('po zapisie: inne pytanie bez zmian', await page.locator('#ed-save').isDisabled() && (await page.locator('.ed-state').innerText()) === '');
  await page.locator('#ed-replace').click();
  await page.setInputFiles('#ed-file', { name: 'wolny.jpg', mimeType: 'image/jpeg', buffer: readFileSync(new URL('../../LimeControlImageRating/assets/sample-watch.jpg', import.meta.url)) });
  check('wgrywanie w toku: pytania nie można zmienić', await select.isDisabled());
  await page.locator('#ed-replace').waitFor();
  check('po wgraniu: wybór pytania odblokowany', !(await select.isDisabled()) && (await select.inputValue()) === String(Q.QE) && /wolny-/.test(await page.locator('.ed-stage img').getAttribute('src')));
  await page.close({ runBeforeUnload: false });
});
await section('treść na żywo', async () => {
  const sid = await L.importSurvey(liveFixture());
  await L.activate(sid);
  const page = await newPage();
  await page.goto(L.surveyUrl(sid)); await L.next(page); await wait(page, 400);
  const w = page.locator('.lcir');
  await w.locator('.lcir-pin').nth(0).click();
  await page.locator('label', { hasText: /^\s*Zielony\s*$/ }).first().click(); await wait(page, 500);
  check('nazwa elementu zmieniona przez ExpressionScript', (await w.locator('.lcir-row-name').nth(0).innerText()) === 'Pasek: Zielony' && (await w.locator('.lcir-name').innerText()) === 'Pasek: Zielony' && /Pasek: Zielony/.test(await w.locator('.lcir-pin').nth(0).getAttribute('aria-label')), await w.locator('.lcir-row-name').nth(0).innerText());
  await L.next(page); await wait(page, 900);
  check('„miękko” obowiązkowe: neutralny komunikat', (await w.locator('.lcir-error').textContent()) === 'Ten element nie ma jeszcze oceny.' && (await w.locator('.lcir-row-value').nth(0).textContent()) === 'bez oceny', await w.locator('.lcir-row-value').nth(0).textContent());
  await page.close();
  await L.rpc('delete_survey', sid);
});

await L.rpc('delete_survey', testSid);
await browser.close();
console.log(`${failed ? 'NIEPOWODZENIE' : 'OK'}: ${passed} sprawdzeń poprawnych, ${failed} błędów. Aktywna ankieta przykładowa: ${exampleSid}`);
process.exitCode = failed ? 1 : 0;
