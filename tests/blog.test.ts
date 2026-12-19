import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PILLAR_POSTS, atomFeed, injectPillarGuides, loadPosts, renderBlog, sitemap } from '../site-src/blog.mjs';

test('blog publishes only posts dated on or before the build day', () => {
  const all = loadPosts({ drafts: true });
  assert.ok(all.length >= 2, 'expected at least two posts in site-src/blog');
  const first = all[all.length - 1];
  const published = loadPosts({ asOf: first.date });
  assert.ok(published.every((p: { date: string }) => p.date <= first.date));
  assert.ok(published.some((p: { id: string }) => p.id === first.id));
  assert.equal(loadPosts({ asOf: '2000-01-01' }).length, 0);
});

test('every post renders in PL, EN and DE with article metadata and sitemap entries', () => {
  const posts = loadPosts({ drafts: true });
  const pages = renderBlog(posts) as { path: string; html: string }[];
  assert.equal(pages.length, 3 * (posts.length + 1));
  for (const page of pages.filter((p) => !p.path.endsWith('index.html'))) {
    assert.match(page.html, /"@type": "BlogPosting"/, page.path);
    assert.match(page.html, /<meta property="og:type" content="article" \/>/, page.path);
    assert.equal((page.html.match(/<h1[\s>]/g) || []).length, 1, page.path);
    assert.doesNotMatch(page.html, /\{\{[^}]+\}\}/, page.path);
  }
  const xml = sitemap(posts);
  // An updated post carries the date of its last change, not the publication date.
  for (const p of posts as { id: string; date: string; langs: { pl: { updated?: string } } }[]) {
    const { updated } = p.langs.pl;
    assert.ok(xml.includes(`<lastmod>${updated && updated > p.date ? updated : p.date}</lastmod>`), p.id);
  }
});

test('Atom feeds list published posts with absolute links in every language', () => {
  const posts = loadPosts({ drafts: true });
  for (const lang of ['pl', 'en', 'de']) {
    const xml = atomFeed(posts, lang);
    assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>\n<feed xmlns="http:\/\/www.w3.org\/2005\/Atom"/);
    assert.equal((xml.match(/<entry>/g) || []).length, posts.length);
    assert.doesNotMatch(xml, /href="\//, 'feed links must be absolute');
    assert.doesNotMatch(xml, /&(?!amp;|lt;|gt;|quot;|#)/, 'unescaped ampersand');
  }
  assert.match(atomFeed([], 'en'), /<feed[\s\S]*<\/feed>/);
});

test('pillar pages get their guides once, only for known posts', () => {
  const posts = loadPosts({ drafts: true });
  const ids = new Set(posts.map((p: { id: string }) => p.id));
  for (const list of Object.values(PILLAR_POSTS)) for (const id of list || []) assert.ok(ids.has(id), `unknown post id ${id}`);
  const page = '<html><body>\n  <main id="main">\n    <p>x</p>\n  </main>\n</body></html>';
  const once = injectPillarGuides(page, 'themes', 'en', posts);
  assert.match(once, /<!--pillar-guides-->[\s\S]*<\/section>\n    <!--\/pillar-guides-->\n  <\/main>/);
  assert.equal(injectPillarGuides(once, 'themes', 'en', posts), once, 'injection must be idempotent');
  assert.equal(injectPillarGuides(once, 'themes', 'en', []), page, 'no published guides → block removed');
  assert.equal(injectPillarGuides(page, 'plugins', 'en', posts.filter((p: { id: string }) => !PILLAR_POSTS.plugins.includes(p.id))), page, 'no matching guides → page unchanged');
});
