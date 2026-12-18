#!/usr/bin/env node
/**
 * Sprawdza wygenerowaną stronę (katalog site/):
 *   node site-src/check.mjs
 *
 *  - każdy link wewnętrzny (href, src) wskazuje istniejący plik,
 *  - każda kotwica (#id) istnieje na stronie docelowej,
 *  - każda podstrona ma odpowiedniki we wszystkich językach (hreflang) i dokładnie jeden nagłówek <h1>,
 *  - w treści nie został żaden nierozwinięty znacznik {{…}},
 *  - tytuł (≤ 60) i opis (≤ 155 znaków) stron z PAGE_DATES mieszczą się w wynikach wyszukiwania.
 *
 * Kończy się kodem 1, gdy znajdzie błąd — używane w CI (npm run check:site).
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPosts, registerRoutes } from './blog.mjs';
import { LANGS, PAGE_DATES, ROUTES, SITE_URL, outputPath } from './chrome.mjs';
import { campaignsInstaller, campaignsVersion } from './pages/campaigns.mjs';
import { electionRelease } from './pages/election-research.mjs';

// Artykuły bloga opublikowane na dziś (te same, które zbudował build.mjs) — jako trasy do sprawdzenia.
registerRoutes(loadPosts());

const SITE = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

/** Ścieżka URL (bez domeny) → plik w site/. */
function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  const file = join(SITE, clean.endsWith('/') ? `${clean}index.html` : clean);
  return existsSync(file) && statSync(file).isFile() ? file : null;
}

const pages = new Map();
for (const file of htmlFiles(SITE)) {
  const html = readFileSync(file, 'utf8');
  pages.set(file, { html, ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])) });
}

const errors = [];
const report = (file, message) => errors.push(`${relative(SITE, file)}: ${message}`);

for (const [file, { html, ids }] of pages) {
  const own = `/${relative(SITE, file).replace(/\\/g, '/')}`;
  if (/\{\{[A-Za-z_]+\}\}/.test(html)) report(file, 'nierozwinięty znacznik {{…}}');
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) report(file, `oczekiwano jednego <h1>, jest ${h1}`);
  if (!/<html lang="(pl|en|de)"[ >]/.test(html)) report(file, 'brak atrybutu lang w <html>');
  if (!/<title>[^<]{10,}<\/title>/.test(html)) report(file, 'brak tytułu strony');

  // Także <source srcset>: przy błędzie 404 przeglądarka nie wraca do <img>.
  const sources = [...html.matchAll(/\ssrcset="([^"]*)"/g)].flatMap((m) => m[1].split(',').map((item) => [null, 'src', item.trim().split(/\s+/)[0]]));
  for (const [, attr, raw] of [...html.matchAll(/\s(href|src)="([^"]*)"/g), ...sources]) {
    const value = raw.replace(/&amp;/g, '&');
    if (!value || /^(mailto:|tel:|data:|javascript:)/i.test(value)) continue;
    let target = value;
    if (/^https?:\/\//i.test(value)) {
      if (!value.startsWith(`${SITE_URL}/`) && value !== SITE_URL) continue; // link zewnętrzny
      target = value.slice(SITE_URL.length) || '/';
    }
    const [pathPart, anchor] = target.split('#');
    let targetFile = file;
    if (pathPart) {
      const absolutePath = pathPart.startsWith('/') ? pathPart : join(dirname(own), pathPart).replace(/\\/g, '/');
      targetFile = resolveFile(absolutePath);
      if (!targetFile) {
        report(file, `${attr}="${value}" — brak pliku`);
        continue;
      }
    }
    if (anchor && attr === 'href' && targetFile.endsWith('.html')) {
      const targetIds = pages.get(targetFile)?.ids ?? ids;
      if (!targetIds.has(decodeURIComponent(anchor))) report(file, `href="${value}" — brak kotwicy #${anchor}`);
    }
  }
}

// Każda trasa ma plik w obu językach, a strona wskazuje swoją wersję w drugim języku.
for (const page of Object.keys(ROUTES)) {
  for (const lang of LANGS) {
    const file = join(SITE, outputPath(page, lang));
    const entry = pages.get(file);
    if (!entry) {
      errors.push(`${outputPath(page, lang)}: brak wygenerowanej strony (${page}/${lang})`);
      continue;
    }
    const canonicals = [...entry.html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
    if (canonicals.length !== 1 || canonicals[0][1] !== SITE_URL + ROUTES[page][lang]) {
      report(file, 'nieprawidłowy adres kanoniczny');
    }
    for (const other of LANGS) {
      const expected = `hreflang="${other}" href="${SITE_URL}${ROUTES[page][other]}"`;
      if (!entry.html.includes(expected)) report(file, `brak <link rel="alternate" ${expected}>`);
    }
    if (!new RegExp(`<html lang="${lang}"[ >]`).test(entry.html)) report(file, `oczekiwano lang="${lang}"`);
  }
}

// Długość tytułu i opisu (zasada z SEO.md, rozdz. 5) na stronach, które mają przynosić ruch z wyszukiwarki.
const decode = (text) => text.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
for (const page of Object.keys(PAGE_DATES)) {
  for (const lang of LANGS) {
    const file = join(SITE, outputPath(page, lang));
    const html = pages.get(file)?.html ?? '';
    const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
    const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
    if ([...title].length > 60) report(file, `tytuł ma ${[...title].length} znaków (limit 60)`);
    if (!description || [...description].length > 155) report(file, `opis ma ${[...description].length} znaków (limit 155)`);
  }
}

// Check the current installer and each localized example separately.
for (const lang of LANGS) {
  const file = join(SITE, outputPath('campaigns', lang));
  const main = pages.get(file)?.html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
  if (/<form\b/i.test(main) || !main.includes('id="start"')) {
    report(file, 'strona Campaigns powinna prowadzić do samodzielnego startu bez formularza');
  }
  const editions = main.match(/<section id="editions"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? '';
  const single = main.match(/<section id="report"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? '';
  const examplePdf = [...editions.matchAll(/href="([^"]+\.pdf)"/g)]
    .map(match => match[1]).find(url => url.endsWith(`-${campaignsVersion}.pdf`));
  if (!main.includes('href="#editions"') || !['2026', '2027', '2028'].every(year => editions.includes(year))
      || !examplePdf || !editions.includes(`href="${examplePdf.slice(0, -4)}.csv"`)) {
    report(file, 'brak porównania trzech edycji Campaigns lub jednego z jego eksportów PDF i CSV');
  }
  if (!editions.includes('2027.csv"')) report(file, 'brak przykładowego rejestru wejściowego Campaigns');
  if (!single.includes('-0.2.0.pdf"')) report(file, 'brak raportu trzech etapów kampanii 2026');
  const assets = [...main.matchAll(/<(?:a|img)\b[^>]*\s(?:href|src)="([^"]+\.(pdf|webp|zip|csv))"[^>]*>/g)];
  if (!assets.some(([, url]) => url === campaignsInstaller)) report(file, 'brak aktualnego instalatora Campaigns');
  const materials = assets.filter(([, url]) => url !== campaignsInstaller);
  if (!materials.some(([, url]) => url.endsWith(`-${campaignsVersion}.webp`)) || !materials.some(([, , ext]) => ext === 'zip')) {
    report(file, 'brak podglądu porównania edycji lub pakietu ćwiczeniowego Campaigns');
  }
  for (const [tag, url, ext] of materials) {
    if (!url.startsWith(ROUTES.campaigns[lang]) || (ext === 'pdf' && !tag.includes(`hreflang="${lang}"`))) {
      report(file, `materiał Campaigns w niewłaściwej wersji językowej: ${url}`);
    }
  }
}

// The catalog tile opens the product, which leads to the country-specific release.
const pluginRepository = 'https://github.com/lukasz5/limecontrol-election-polls';
const releaseDirectory = `${pluginRepository}/releases/download/v${electionRelease.version}/`;
const releaseFiles = [electionRelease.zip, 'fala-1.lss', 'fala-2.lss', 'SHA256SUMS'];
const releaseLinks = new Set(releaseFiles.map(name => releaseDirectory + name));
for (const lang of LANGS) {
  const catalog = join(SITE, outputPath('plugins', lang));
  const product = join(SITE, outputPath('election', lang));
  const productUrl = ROUTES.election[lang];
  const moduleUrl = ROUTES.electionPoland[lang];
  const catalogLinks = pages.get(catalog)?.html.match(/<a\s[^>]*>/g) ?? [];
  if (!catalogLinks.some(tag => tag.includes('id="LimeControlElectionPolls"') && tag.includes(`href="${productUrl}"`))) {
    report(catalog, 'kafelek LimeControl Elections powinien otwierać stronę produktu');
  }
  const productHtml = pages.get(product)?.html ?? '';
  if (!productHtml.includes('<h1>LimeControl Elections</h1>') || !productHtml.includes(`href="${moduleUrl}"`)) {
    report(product, 'brak nazwy produktu lub wejścia do modułu krajowego');
  }
  if (!productHtml.includes(`href="${releaseDirectory}${electionRelease.zip}"`)) {
    report(product, 'brak bezpośredniego odsyłacza do instalatora wspólnego planera');
  }
  if (!productHtml.includes(`href="${moduleUrl}#planner"`)) {
    report(product, 'brak wejścia do przykładu planera kampanii');
  }
  const file = join(SITE, outputPath('electionPoland', lang));
  const entry = pages.get(file);
  if (!entry) continue;
  const { html } = entry;
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
  const links = [...main.matchAll(/<a\b([^>]*?)\shref="([^"]+)"([^>]*)>/g)];
  if (!links.some(([, , href]) => href === productUrl)) report(file, 'brak powrotu do strony produktu');
  if (!links.some(([, , href]) => href === pluginRepository)) report(file, 'brak odsyłacza do repozytorium wtyczki');
  const downloads = new Set();
  for (const [, before, href, after] of links) {
    if (!/\sdownload(?:\s|=|$)/.test(before + after) && !href.includes('/releases/download/')) continue;
    downloads.add(href);
    if (!releaseLinks.has(href)) report(file, `niepoprawny adres pliku wydania: ${href}`);
  }
  for (const href of releaseLinks) {
    if (!downloads.has(href)) report(file, `brak odsyłacza do ${href}`);
  }
  if (!main.replaceAll('<wbr>', '').includes(`<samp>${electionRelease.sha256}</samp>`)) {
    report(file, 'brak sumy SHA-256 zakwalifikowanego pakietu ZIP');
  }
}

if (errors.length) {
  console.error(`✗ ${errors.length} błędów na stronie:\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  process.exit(1);
}
console.log(`✓ Strona: ${pages.size} plików HTML, linki wewnętrzne, kotwice i wersje językowe są poprawne.`);
