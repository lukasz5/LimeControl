import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadPosts, renderBlog, sitemap } from '../site-src/blog.mjs';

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
  for (const p of posts) assert.ok(xml.includes(`<lastmod>${p.date}</lastmod>`));
});
