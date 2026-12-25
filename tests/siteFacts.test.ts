import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { LANGS as APP_LANGS } from '../src/i18n/index.ts';
import { loadPosts, registerRoutes } from '../site-src/blog.mjs';
import { LANGS, MOBILE_GUIDE_VERSION, MOBILE_OS_MIN, ROUTES, SITE_URL, STORE_VERSIONS, absolute, faqPage, storeVersionNote } from '../site-src/chrome.mjs';
import { llmsTxt } from '../site-src/llms.mjs';

type Post = { id: string; date: string };

const read = (file: string) => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const fakePage = (path: string) => `<title>Strona ${path}</title><meta name="description" content="Opis &amp; ${path}" />`;

test('języki aplikacji na stronie głównej są takie same jak w kodzie aplikacji', () => {
  for (const lang of LANGS) {
    const html = read(`site-src/pages/home.${lang}.html`);
    const app = html.slice(html.indexOf('"@type": "SoftwareApplication"'));
    const listed = JSON.parse(app.match(/"inLanguage": (\[[^\]]*\])/)![1]);
    assert.deepEqual([...listed].sort(), [...APP_LANGS].sort(), lang);
  }
});

test('najstarsze systemy podane na stronie zgadzają się z projektami iOS i Android', () => {
  const ios = read('mobile/ios/App/App.xcodeproj/project.pbxproj').match(/IPHONEOS_DEPLOYMENT_TARGET = (\d+)/)![1];
  assert.equal(MOBILE_OS_MIN.ios, `iOS ${ios}`);
  const sdk = Number(read('mobile/android/variables.gradle').match(/minSdkVersion = (\d+)/)![1]);
  assert.equal(MOBILE_OS_MIN.android, { 26: 'Android 8.0', 27: 'Android 8.1', 28: 'Android 9' }[sdk], `minSdkVersion ${sdk}`);
});

test('uwaga o wersji dotyczy tylko sklepu ze starszą aplikacją i znika, gdy oba są aktualne', () => {
  const current = { appStore: MOBILE_GUIDE_VERSION, googlePlay: MOBILE_GUIDE_VERSION };
  for (const lang of LANGS) {
    for (const form of ['full', 'short', 'german']) {
      assert.equal(storeVersionNote(lang, form, current), '');
      const note = storeVersionNote(lang, form, { ...current, googlePlay: '1.1.0' });
      assert.ok(note.includes('Google Play 1.1.0'), `${lang}/${form}: sklep ze starszą wersją`);
      assert.ok(!note.includes(`App Store ${MOBILE_GUIDE_VERSION}`), `${lang}/${form}: aktualny sklep nie jest „starszy”`);
      const both = storeVersionNote(lang, form, { appStore: '1.1.0', googlePlay: '1.1.0' });
      assert.ok(both.includes('App Store 1.1.0, Google Play 1.1.0'), `${lang}/${form}: oba sklepy`);
    }
  }
  assert.equal(storeVersionNote('en', 'full', { appStore: '1.10.0', googlePlay: '2.0.0' }), '', 'numery wersji porównujemy liczbowo');
  assert.match(STORE_VERSIONS.appStore, /^\d+\.\d+\.\d+$/);
  assert.match(STORE_VERSIONS.googlePlay, /^\d+\.\d+\.\d+$/);
});

test('FAQPage powstaje z widocznych pytań, bez znaczników HTML', () => {
  const body = `<h2>FAQ</h2><div class="faq mo-faq">
    <details><summary>Czy to działa?</summary><p>Tak, w <a href="/x">wersji&nbsp;6</a> &amp; 7.</p><p>Drugi akapit.</p></details>
    <details><summary>A &lt;b&gt;?</summary><p>Nie.</p></details>
  </div><details><summary>Sumy kontrolne</summary><p>To nie jest pytanie.</p></details>`;
  const faq = faqPage(body, 'pl', 'plugins')!;
  assert.equal(faq['@type'], 'FAQPage');
  assert.equal(faq.url, absolute(ROUTES.plugins.pl));
  assert.deepEqual(faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]), [
    ['Czy to działa?', 'Tak, w wersji 6 & 7. Drugi akapit.'],
    ['A <b>?', 'Nie.'],
  ]);
  assert.equal(faqPage('<details><summary>x</summary><p>y</p></details>', 'pl', 'plugins'), null);
});

test('llms.txt wymienia wszystkie strony w trzech językach i tylko opublikowane poradniki', () => {
  const all: Post[] = loadPosts({ drafts: true });
  registerRoutes(all);
  const first = all[all.length - 1];
  const published: Post[] = loadPosts({ asOf: first.date });
  const text = llmsTxt(published, fakePage);
  assert.match(text, /^# LimeControl\n\n> [^\n]*not affiliated with LimeSurvey GmbH[^\n]*\n\n- /);
  assert.equal(text, llmsTxt(published, fakePage), 'ten sam wynik przy każdym przebiegu');
  assert.ok(text.includes('): Opis & '), 'encje HTML są rozwinięte');
  for (const lang of LANGS) {
    for (const [page, routes] of Object.entries(ROUTES as Record<string, Record<string, string>>)) {
      const isPost = page.startsWith('post:');
      const expected = page !== 'notFound' && (!isPost || published.some((p) => `post:${p.id}` === page));
      assert.equal(text.includes(`](${SITE_URL}${routes[lang]})`), expected, `${page}/${lang}`);
    }
  }
  assert.throws(() => llmsTxt([], () => '<title>Bez opisu</title>'), /nie ma tytułu lub opisu/);
});
