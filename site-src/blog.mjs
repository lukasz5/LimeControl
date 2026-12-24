#!/usr/bin/env node
/**
 * Blog i poradniki limecontrol.eu (PL, EN, DE) oraz sitemap.xml i llms.txt.
 *
 *   node site-src/blog.mjs              buduje tylko blog, sitemap.xml i llms.txt (szybko, bez paczek motywów)
 *   node site-src/blog.mjs --drafts     to samo, ale razem z artykułami zaplanowanymi na później (podgląd)
 *   BLOG_TODAY=2026-12-24 node …        buduje stronę tak, jak będzie wyglądać danego dnia
 *
 * Pełne `npm run build:site` też woła ten moduł. Codzienny przebieg .github/workflows/deploy.yml
 * uruchamia `node site-src/blog.mjs` i wdraża stronę tylko wtedy, gdy pojawił się nowy artykuł —
 * dzięki temu artykuły z datą w przyszłości publikują się same, bez ręcznego wdrożenia.
 *
 * Artykuł to katalog site-src/blog/<RRRR-MM-DD>-<id>/ z plikami pl.html, en.html i de.html.
 * Data w nazwie katalogu to data publikacji (strefa Europe/Warsaw). Każdy plik zaczyna się od:
 *   <!--meta
 *   { "slug": "adres-artykulu", "title": "…", "description": "…", "lead": "…", "tags": ["API"],
 *     "updated": "RRRR-MM-DD" (opcjonalnie) }
 *   -->
 * a dalej zawiera sekcje <section id="…"><h2>…</h2>…</section> — z nich powstaje spis treści.
 *
 * Znaczniki w treści: {{APP_URL}}, {{GITHUB_URL}}, {{STACK_URL}}, {{STREFAANKIET_URL}}, {{CONTACT_EMAIL}},
 * adresy podstron w języku artykułu ({{docs}}, {{themes}}, {{templates}}, {{plugins}}, {{blog}}, {{home}}),
 * {{IOS_MIN}} i {{ANDROID_MIN}} (najstarsze systemy), {{STORE_VERSION_NOTE}} (uwaga o wersji w sklepach, patrz chrome.mjs)
 * oraz {{post:<id>}} — adres innego artykułu w tym samym języku. Link może prowadzić tylko do artykułu
 * opublikowanego najpóźniej tego samego dnia, więc nigdy nie wskaże strony, której jeszcze nie ma.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  APP_URL, AUTHOR_URL, CONTACT_EMAIL, GITHUB_URL, LANGS, MOBILE_OS_MIN, PAGE_DATES, ROUTES, SITE_URL, STACK_URL, STREFAANKIET_URL,
  absolute, chromeText, defaultOgImage, esc, formatDate, layout, outputPath, storeVersionNote,
} from './chrome.mjs';
import { llmsTxt } from './llms.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SITE = join(ROOT, '..', 'site');
const POSTS_DIR = join(ROOT, 'blog');

const S = {
  pl: {
    indexTitle: 'Blog LimeControl — poradniki LimeSurvey krok po kroku',
    indexDescription: 'Praktyczne poradniki: API RemoteControl 2, LimeSurvey w Dockerze, aplikacja mobilna, motywy, szablony ankiet, wywiady CATI/CAPI i eksport wyników.',
    eyebrow: 'Blog i poradniki',
    h1: 'Poradniki LimeSurvey i LimeControl',
    lead: 'Konkretne instrukcje krok po kroku: jak skonfigurować LimeSurvey, połączyć go z aplikacją, przygotować ankietę i zebrać wyniki. Nowy poradnik co kilka dni.',
    read: (m) => `${m} min czytania`,
    by: 'Autor:',
    published: 'Opublikowano',
    updated: 'Zaktualizowano',
    toc: 'W tym poradniku',
    more: 'Czytaj dalej',
    related: 'Przeczytaj też',
    allPosts: 'Wszystkie poradniki',
    ctaH: 'Wypróbuj LimeControl na swoich ankietach',
    ctaP: 'Darmowa aplikacja open source dla LimeSurvey 3.x–7.x — w przeglądarce, na iOS i Androidzie.',
    ctaApp: 'Otwórz aplikację',
    ctaDocs: 'Dokumentacja',
    empty: 'Pierwszy poradnik pojawi się wkrótce.',
    feedTitle: 'Blog LimeControl — poradniki LimeSurvey',
    guidesH: 'Poradniki krok po kroku',
  },
  en: {
    indexTitle: 'LimeControl blog — step-by-step LimeSurvey guides',
    indexDescription: 'Practical guides: the RemoteControl 2 API, LimeSurvey in Docker, the mobile app, survey themes and templates, CATI/CAPI interviews and exporting results.',
    eyebrow: 'Blog & guides',
    h1: 'LimeSurvey and LimeControl guides',
    lead: 'Hands-on, step-by-step instructions: set up LimeSurvey, connect it to the app, prepare a survey and collect the results. A new guide every few days.',
    read: (m) => `${m} min read`,
    by: 'By',
    published: 'Published',
    updated: 'Updated',
    toc: 'In this guide',
    more: 'Read more',
    related: 'Read next',
    allPosts: 'All guides',
    ctaH: 'Try LimeControl on your own surveys',
    ctaP: 'A free, open-source app for LimeSurvey 3.x–7.x — in the browser, on iOS and Android.',
    ctaApp: 'Open the app',
    ctaDocs: 'Documentation',
    empty: 'The first guide is coming soon.',
    feedTitle: 'LimeControl blog — LimeSurvey guides',
    guidesH: 'Step-by-step guides',
  },
  de: {
    indexTitle: 'LimeControl-Blog — LimeSurvey-Anleitungen Schritt für Schritt',
    indexDescription: 'Praxisnahe Anleitungen: RemoteControl-2-API, LimeSurvey mit Docker, die mobile App, Umfrage-Designs und -Vorlagen, CATI/CAPI-Interviews und Datenexport.',
    eyebrow: 'Blog & Ratgeber',
    h1: 'Anleitungen für LimeSurvey und LimeControl',
    lead: 'Konkrete Schritt-für-Schritt-Anleitungen: LimeSurvey einrichten, mit der App verbinden, eine Umfrage vorbereiten und die Ergebnisse auswerten. Alle paar Tage eine neue Anleitung.',
    read: (m) => `${m} Min. Lesezeit`,
    by: 'Von',
    published: 'Veröffentlicht',
    updated: 'Aktualisiert',
    toc: 'In dieser Anleitung',
    more: 'Weiterlesen',
    related: 'Auch interessant',
    allPosts: 'Alle Anleitungen',
    ctaH: 'Testen Sie LimeControl mit Ihren eigenen Umfragen',
    ctaP: 'Eine kostenlose Open-Source-App für LimeSurvey 3.x–7.x — im Browser, auf iOS und Android.',
    ctaApp: 'App öffnen',
    ctaDocs: 'Dokumentation',
    empty: 'Die erste Anleitung erscheint in Kürze.',
    feedTitle: 'LimeControl-Blog — LimeSurvey-Anleitungen',
    guidesH: 'Anleitungen Schritt für Schritt',
  },
};

/** Dzisiejsza data (RRRR-MM-DD) w Polsce albo wartość BLOG_TODAY. */
export function today() {
  if (process.env.BLOG_TODAY) return process.env.BLOG_TODAY;
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

function parse(file) {
  const raw = readFileSync(file, 'utf8');
  const match = raw.match(/^<!--meta\s*([\s\S]*?)\s*-->\s*/);
  if (!match) throw new Error(`${file}: brak bloku <!--meta … --> na początku pliku`);
  let meta;
  try {
    meta = JSON.parse(match[1]);
  } catch (err) {
    throw new Error(`${file}: nieprawidłowy JSON w bloku meta — ${err.message}`);
  }
  for (const key of ['slug', 'title', 'description', 'lead']) if (!meta[key]) throw new Error(`${file}: brak pola „${key}”`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(meta.slug)) throw new Error(`${file}: slug „${meta.slug}” może mieć tylko małe litery, cyfry i myślniki`);
  if (meta.title.length > 70) console.warn(`! ${file}: tytuł ma ${meta.title.length} znaków (Google pokazuje ok. 60)`);
  if (meta.description.length > 165) console.warn(`! ${file}: opis ma ${meta.description.length} znaków (Google pokazuje ok. 155)`);
  return { ...meta, body: raw.slice(match[0].length) };
}

/**
 * Wszystkie artykuły, od najnowszego. Bez `drafts` tylko te z datą publikacji ≤ `asOf`.
 * @returns {{ id: string, date: string, langs: Record<string, any> }[]}
 */
export function loadPosts({ asOf = today(), drafts = false } = {}) {
  if (!existsSync(POSTS_DIR)) return [];
  const posts = readdirSync(POSTS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const m = d.name.match(/^(\d{4}-\d{2}-\d{2})-([a-z0-9-]+)$/);
      if (!m) throw new Error(`site-src/blog/${d.name}: nazwa katalogu musi mieć postać RRRR-MM-DD-id`);
      const langs = {};
      for (const lang of LANGS) {
        const file = join(POSTS_DIR, d.name, `${lang}.html`);
        if (!existsSync(file)) throw new Error(`site-src/blog/${d.name}: brak wersji ${lang}.html`);
        langs[lang] = parse(file);
      }
      return { id: m[2], date: m[1], dir: d.name, langs };
    });
  const ids = new Set();
  for (const p of posts) {
    if (ids.has(p.id)) throw new Error(`site-src/blog: powtórzony identyfikator artykułu „${p.id}”`);
    ids.add(p.id);
  }
  return posts.filter((p) => drafts || p.date <= asOf).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

const postRoute = (p) => ({
  pl: `/blog/${p.langs.pl.slug}.html`,
  en: `/en/blog/${p.langs.en.slug}.html`,
  de: `/de/blog/${p.langs.de.slug}.html`,
});

/** Dopisuje artykuły do ROUTES (klucz „post:<id>”), żeby szkielet, sitemap i check.mjs je znały. */
export function registerRoutes(posts) {
  for (const key of Object.keys(ROUTES)) if (key.startsWith('post:')) delete ROUTES[key];
  for (const p of posts) ROUTES[`post:${p.id}`] = postRoute(p);
}

const minutes = (html) => Math.max(2, Math.round(html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length / 200));

function applyTokens(text, lang, post, all) {
  const values = {
    APP_URL, GITHUB_URL, STACK_URL, STREFAANKIET_URL, CONTACT_EMAIL,
    IOS_MIN: MOBILE_OS_MIN.ios, ANDROID_MIN: MOBILE_OS_MIN.android, STORE_VERSION_NOTE: storeVersionNote(lang),
    ...Object.fromEntries(Object.keys(ROUTES).filter((k) => !k.startsWith('post:')).map((k) => [k, ROUTES[k][lang]])),
  };
  return text.replace(/\{\{([A-Za-z_]+|post:[a-z0-9-]+)\}\}/g, (_m, key) => {
    if (key.startsWith('post:')) {
      const target = all.find((p) => p.id === key.slice(5));
      if (!target) throw new Error(`site-src/blog/${post.dir}/${lang}.html: nie ma artykułu {{${key}}}`);
      if (target.date > post.date) throw new Error(`site-src/blog/${post.dir}/${lang}.html: {{${key}}} wskazuje artykuł opublikowany później (${target.date})`);
      return postRoute(target)[lang];
    }
    if (!(key in values)) throw new Error(`site-src/blog/${post.dir}/${lang}.html: nieznany znacznik {{${key}}}`);
    return values[key];
  });
}

/** Adres kanału Atom bloga w danym języku (np. /en/blog/feed.xml). */
export const feedPath = (lang) => `${ROUTES.blog[lang]}feed.xml`;

const feedLink = (lang) => `\n  <link rel="alternate" type="application/atom+xml" title="${esc(S[lang].feedTitle)}" href="${feedPath(lang)}" />`;

const ARROW = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

function card(p, lang, headingTag = 'h2') {
  const m = p.langs[lang];
  return `        <article class="card post-card">
          <p class="post-meta"><time datetime="${p.date}">${formatDate(p.date, lang)}</time> · ${S[lang].read(minutes(m.body))}</p>
          <${headingTag}><a href="${postRoute(p)[lang]}">${esc(m.title)}</a></${headingTag}>
          <p>${esc(m.description)}</p>
          ${m.tags?.length ? `<ul class="post-tags">${m.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
          <a class="post-more" href="${postRoute(p)[lang]}" aria-hidden="true" tabindex="-1">${S[lang].more} ${ARROW}</a>
        </article>`;
}

function renderIndex(posts, lang) {
  const s = S[lang];
  const body = `
  <main id="main">
    <section class="hero hero-themes">
      <div class="container">
        <div>
          <span class="eyebrow">${s.eyebrow}</span>
          <h1>${s.h1}</h1>
          <p class="lead">${s.lead}</p>
        </div>
      </div>
    </section>

    <section class="section-soft blog-list">
      <div class="container">
${posts.length ? `        <div class="grid grid-3">\n${posts.map((p) => card(p, lang)).join('\n')}\n        </div>` : `        <p>${s.empty}</p>`}
      </div>
    </section>
  </main>`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: s.h1,
    description: s.indexDescription,
    url: absolute(ROUTES.blog[lang]),
    inLanguage: lang,
    publisher: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'LimeControl', url: SITE_URL },
    blogPost: posts.map((p) => ({
      '@type': 'BlogPosting',
      headline: p.langs[lang].title,
      url: absolute(postRoute(p)[lang]),
      datePublished: p.date,
    })),
  };
  return {
    path: outputPath('blog', lang),
    html: layout({ lang, page: 'blog', title: s.indexTitle, description: s.indexDescription, jsonLd, body, extraHead: feedLink(lang) }),
  };
}

function renderPost(post, lang, posts) {
  const s = S[lang];
  const m = post.langs[lang];
  const page = `post:${post.id}`;
  const content = applyTokens(m.body, lang, post, posts).trim();
  const sections = [...content.matchAll(/<section id="([^"]+)"[^>]*>\s*<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((x) => ({ id: x[1], title: x[2].replace(/<[^>]+>/g, '') }));
  if (sections.length < 2) throw new Error(`site-src/blog/${post.dir}/${lang}.html: artykuł potrzebuje co najmniej dwóch sekcji <section id><h2>`);
  if (/<h1[\s>]/.test(content)) throw new Error(`site-src/blog/${post.dir}/${lang}.html: nagłówek <h1> tworzy szablon z pola „title” — usuń go z treści`);
  const related = posts.filter((p) => p.id !== post.id).slice(0, 3);
  const updated = m.updated && m.updated > post.date ? m.updated : null;
  const names = chromeText(lang).footer;

  const body = `
  <div class="container docs post">
    <nav class="docs-nav" aria-label="${s.toc}">
      <p>${s.toc}</p>
      <ul>
${sections.map((x) => `        <li><a href="#${x.id}">${x.title}</a></li>`).join('\n')}
      </ul>
      <p><a class="post-back" href="${ROUTES.blog[lang]}">← ${s.allPosts}</a></p>
    </nav>

    <main id="main" class="prose">
      <article>
        <header class="post-header">
          <nav class="crumbs" aria-label="breadcrumb"><a href="${ROUTES.home[lang]}">LimeControl</a> › <a href="${ROUTES.blog[lang]}">${names.blog}</a></nav>
          <h1>${esc(m.title)}</h1>
          <p class="lead-docs">${m.lead}</p>
          <p class="post-meta">${s.by} <a href="${AUTHOR_URL}" rel="author noopener">strefabadan.pl</a> · ${s.published} <time datetime="${post.date}">${formatDate(post.date, lang)}</time>${updated ? ` · ${s.updated} <time datetime="${updated}">${formatDate(updated, lang)}</time>` : ''} · ${s.read(minutes(content))}</p>
        </header>

${content}

        <aside class="callout post-cta">
          <p><strong>${s.ctaH}</strong></p>
          <p>${s.ctaP}</p>
          <p class="post-cta-actions"><a class="btn btn-primary btn-sm" href="${APP_URL}">${s.ctaApp}</a> <a class="btn btn-ghost btn-sm" href="${ROUTES.docs[lang]}">${s.ctaDocs}</a></p>
        </aside>
      </article>
${related.length ? `
      <section class="post-related" aria-labelledby="related-h">
        <h2 id="related-h">${s.related}</h2>
        <div class="grid grid-2">
${related.slice(0, 2).map((p) => card(p, lang, 'h3')).join('\n')}
        </div>
      </section>` : ''}
    </main>
  </div>`;

  const url = absolute(ROUTES[page][lang]);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: m.title,
    description: m.description,
    inLanguage: lang,
    datePublished: post.date,
    dateModified: updated || post.date,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    image: absolute(defaultOgImage(lang)),
    keywords: (m.tags || []).join(', '),
    author: { '@type': 'Organization', name: 'strefabadan.pl', url: AUTHOR_URL },
    publisher: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'LimeControl', url: SITE_URL, logo: { '@type': 'ImageObject', url: absolute('/apple-touch-icon.png') } },
  };
  return {
    path: outputPath(page, lang),
    html: layout({
      lang, page, title: m.title, description: m.description, jsonLd,
      ogType: 'article',
      extraHead: `\n  <meta property="article:published_time" content="${post.date}" />${updated ? `\n  <meta property="article:modified_time" content="${updated}" />` : ''}${feedLink(lang)}`,
      crumbs: [
        { name: 'LimeControl', path: ROUTES.home[lang] },
        { name: names.blog, path: ROUTES.blog[lang] },
        { name: m.title, path: ROUTES[page][lang] },
      ],
      body,
    }),
  };
}

/** Strony bloga (lista + artykuły) we wszystkich językach. Woła registerRoutes. */
export function renderBlog(posts) {
  registerRoutes(posts);
  return LANGS.flatMap((lang) => [renderIndex(posts, lang), ...posts.map((p) => renderPost(p, lang, posts))]);
}

const PRIORITY = { home: '1.0', themes: '0.9', templates: '0.9', plugins: '0.9', menuOrders: '0.8', campaigns: '0.8', election: '0.8', electionPoland: '0.8', docs: '0.8', blog: '0.7', privacy: '0.3' };

/** Demo pytań JSON (osobna aplikacja w site/pytania-json/, tylko PL i EN). */
const JSON_DEMO_ROUTES = { pl: '/pytania-json/', en: '/pytania-json/en/' };

/** sitemap.xml: każda trasa z ROUTES w każdym języku, z alternatywami hreflang; <lastmod> dla artykułów i stron z PAGE_DATES. */
export function sitemap(posts) {
  const lastmod = {
    ...PAGE_DATES,
    ...Object.fromEntries(posts.map((p) => [`post:${p.id}`, p.langs.pl.updated && p.langs.pl.updated > p.date ? p.langs.pl.updated : p.date])),
  };
  if (posts.length) lastmod.blog = posts[0].date;
  const urls = Object.keys(ROUTES).filter((page) => page !== 'notFound').flatMap((page) =>
    LANGS.map((lang) => {
      const base = Number(PRIORITY[page] ?? '0.6');
      return `  <url>
    <loc>${absolute(ROUTES[page][lang])}</loc>
${LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${absolute(ROUTES[page][l])}" />`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${absolute(ROUTES[page].en)}" />${lastmod[page] ? `\n    <lastmod>${lastmod[page]}</lastmod>` : ''}
    <changefreq>${page.startsWith('post:') ? 'yearly' : page === 'blog' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${(lang === 'pl' ? base : base - 0.1).toFixed(1)}</priority>
  </url>`;
    }));
  const demoAlternates = Object.entries(JSON_DEMO_ROUTES).map(([l, path]) =>
    `    <xhtml:link rel="alternate" hreflang="${l}" href="${absolute(path)}" />`).join('\n');
  for (const path of Object.values(JSON_DEMO_ROUTES)) {
    urls.push(`  <url>
    <loc>${absolute(path)}</loc>
${demoAlternates}
    <xhtml:link rel="alternate" hreflang="x-default" href="${absolute(JSON_DEMO_ROUTES.en)}" />
  </url>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}

/** Kanał Atom bloga w jednym języku (Google przyjmuje go też jako mapę witryny). */
export function atomFeed(posts, lang) {
  const s = S[lang];
  const stamp = (d) => `${d}T00:00:00Z`;
  const changed = (p) => (p.langs[lang].updated && p.langs[lang].updated > p.date ? p.langs[lang].updated : p.date);
  const updated = posts.length ? posts.map(changed).sort().at(-1) : today();
  const entries = posts.slice(0, 50).map((p) => {
    const m = p.langs[lang];
    const url = absolute(postRoute(p)[lang]);
    return `  <entry>
    <title>${esc(m.title)}</title>
    <link rel="alternate" type="text/html" href="${url}" />
    <id>${url}</id>
    <published>${stamp(p.date)}</published>
    <updated>${stamp(changed(p))}</updated>
    <summary>${esc(m.description)}</summary>
${(m.tags || []).map((t) => `    <category term="${esc(t)}" />`).join('\n')}
  </entry>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${lang}">
  <title>${esc(s.feedTitle)}</title>
  <subtitle>${esc(s.indexDescription)}</subtitle>
  <link rel="self" type="application/atom+xml" href="${absolute(feedPath(lang))}" />
  <link rel="alternate" type="text/html" href="${absolute(ROUTES.blog[lang])}" />
  <id>${absolute(ROUTES.blog[lang])}</id>
  <updated>${stamp(updated)}</updated>
  <author><name>LimeControl</name><uri>${SITE_URL}/</uri></author>
  <icon>${absolute('/apple-touch-icon.png')}</icon>
${entries.join('\n')}
</feed>
`;
}

/**
 * Poradniki pokazywane na stronach produktowych (filarach). Kolejność bez znaczenia — strona pokazuje
 * do trzech najnowszych opublikowanych. `null` = najnowsze artykuły z całego bloga.
 * Nowy artykuł dopisz tu do filaru, którego dotyczy (patrz site-src/SEO.md, „Klastry tematów”).
 */
export const PILLAR_POSTS = {
  home: null,
  themes: ['motyw-ankiety', 'logo-kolory-marki', 'dostepnosc-wcag'],
  templates: ['import-szablonu', 'eksport-wynikow', 'ankieta-nps', 'kod-qr-ankieta'],
  docs: ['api-remotecontrol', 'limesurvey-docker', 'eksport-wynikow', 'aplikacja-mobilna', 'zaproszenia-email', 'czy-limesurvey-darmowy', 'harmonogram-ankiety', 'backup-aktualizacja'],
  plugins: ['menu-qr-restauracja', 'logo-kolory-marki', 'zaproszenia-email', 'api-remotecontrol', 'wywiady-cati'],
  menuOrders: ['menu-qr-restauracja'],
};

const PILLAR_START = '<!--pillar-guides-->';
const PILLAR_END = '<!--/pillar-guides-->';

/** Usuwa poprzedni blok poradników i wstawia aktualny przed ostatnim </main> strony-filaru. */
export function injectPillarGuides(html, page, lang, posts) {
  const clean = html.replace(new RegExp(`\\n?[ \\t]*${PILLAR_START}[\\s\\S]*?${PILLAR_END}`), '');
  const ids = PILLAR_POSTS[page];
  const picked = (ids === null ? posts : posts.filter((p) => ids.includes(p.id))).slice(0, 3);
  if (!picked.length) return clean;
  const at = clean.lastIndexOf('</main>');
  if (at < 0) return clean;
  const s = S[lang];
  const all = `<a class="post-back" href="${ROUTES.blog[lang]}">${s.allPosts} →</a>`;
  const block = page === 'docs'
    ? `    ${PILLAR_START}
      <section class="post-related pillar-guides-prose" aria-labelledby="pillar-guides-h">
        <h2 id="pillar-guides-h">${s.guidesH}</h2>
        <div class="grid grid-2">
${picked.slice(0, 2).map((p) => card(p, lang, 'h3')).join('\n')}
        </div>
        <p>${all}</p>
      </section>
    ${PILLAR_END}
`
    : `    ${PILLAR_START}
    <section class="section-soft pillar-guides" aria-labelledby="pillar-guides-h">
      <div class="container">
        <div class="pillar-guides-head">
          <h2 id="pillar-guides-h">${s.guidesH}</h2>
          ${all}
        </div>
        <div class="grid grid-3">
${picked.map((p) => card(p, lang, 'h3')).join('\n')}
        </div>
      </div>
    </section>
    ${PILLAR_END}
`;
  const lineStart = clean.lastIndexOf('\n', at) + 1;
  return clean.slice(0, lineStart) + block + clean.slice(lineStart);
}

function updatePillars(posts, log) {
  for (const page of Object.keys(PILLAR_POSTS)) {
    for (const lang of LANGS) {
      const file = join(SITE, outputPath(page, lang));
      if (!existsSync(file)) continue;
      const before = readFileSync(file, 'utf8');
      const after = injectPillarGuides(before, page, lang, posts);
      if (after !== before) {
        writeFileSync(file, after);
        log(`✓ site/${outputPath(page, lang)} (poradniki)`);
      }
    }
  }
}

/** Buduje blog, kanały Atom, poradniki na stronach-filarach, sitemap.xml i llms.txt w katalogu site/. Zwraca listę opublikowanych artykułów. */
export function buildBlog({ drafts = false, log = console.log } = {}) {
  const posts = loadPosts({ drafts });
  // Katalogi bloga są w całości generowane — czyścimy je, żeby nie zostały strony szkiców ani usuniętych artykułów.
  for (const lang of LANGS) rmSync(join(SITE, dirname(outputPath('blog', lang))), { recursive: true, force: true });
  for (const { path, html } of renderBlog(posts)) {
    mkdirSync(dirname(join(SITE, path)), { recursive: true });
    writeFileSync(join(SITE, path), html);
    log(`✓ site/${path}`);
  }
  for (const lang of LANGS) {
    writeFileSync(join(SITE, feedPath(lang).slice(1)), atomFeed(posts, lang));
    log(`✓ site${feedPath(lang)}`);
  }
  updatePillars(posts, log);
  writeFileSync(join(SITE, 'sitemap.xml'), sitemap(posts));
  writeFileSync(join(SITE, 'llms.txt'), llmsTxt(posts, (path) => readFileSync(join(SITE, path), 'utf8')));
  log('✓ site/llms.txt');
  log(`✓ site/sitemap.xml (artykuły: ${posts.length}, stan na ${drafts ? 'wszystkie szkice' : today()})`);
  return posts;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  buildBlog({ drafts: process.argv.includes('--drafts') });
}
