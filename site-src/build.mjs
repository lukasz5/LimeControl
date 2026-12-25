#!/usr/bin/env node
/**
 * Buduje całą stronę limecontrol.eu we wszystkich językach (PL, EN, DE):
 *   node site-src/build.mjs          (to samo: npm run build:site)
 *
 *   1. paczki motywów ankiet            → site/szablony/        (limesurvey-themes/build.mjs)
 *   2. pliki szablonów ankiet (.lss)    → site/ankiety/, public/szablony-ankiet/ (survey-templates/build.mjs)
 *   3. podstrony:
 *        pages/home.<lang>.html         → site/index.html,      site/en/index.html,     site/de/index.html
 *        pages/docs.<lang>.html         → site/docs.html,       site/en/docs.html,      site/de/docs.html
 *        pages/privacy.<lang>.html      → site/prywatnosc.html, site/en/privacy.html,   site/de/datenschutz.html
 *        pages/plugins.mjs              → site/wtyczki.html,    site/en/plugins.html,   site/de/plugins.html
 *        pages/themes.mjs               → site/szablony.html,   site/en/themes.html,    site/de/designs.html
 *        pages/not-found.mjs            → site/404.html,        site/en/404.html,       site/de/404.html
 *        pages/templates.mjs            → site/ankiety.html,    site/en/templates.html, site/de/vorlagen.html
 *   4. blog/<RRRR-MM-DD>-<id>/<lang>.html → site/blog/, site/en/blog/, site/de/blog/ (site-src/blog.mjs)
 *      oraz site/sitemap.xml i site/llms.txt ze wszystkimi podstronami i ich wersjami językowymi
 *
 * Kroki 1–2 to otwarte oprogramowanie (motywy i szablony); krok 3 — treść i szkielet strony — jest
 * w całości w tym katalogu i nie jest częścią otwartego kodu (patrz LICENSE.md obok).
 *
 * Każdy plik pages/*.html zaczyna się od komentarza z metadanymi w JSON:
 *   <!--meta
 *   { "title": "…", "description": "…", "ogTitle": "…", "ogDescription": "…", "jsonLd": { … } }
 *   -->
 * a dalej zawiera wszystko, co ma się znaleźć między nagłówkiem a stopką.
 *
 * W treści (i w metadanych) działają znaczniki {{NAZWA}} — patrz tokens() niżej. Nieznany znacznik
 * przerywa budowanie, więc literówka nie trafi na stronę.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build as buildThemes } from '../limesurvey-themes/build.mjs';
import { build as buildTemplates } from '../survey-templates/build.mjs';
import {
  APP_STORE_URL, APP_URL, ASSET_VERSION, AUTHOR_URL, CONTACT_EMAIL, GITHUB_URL, LANGS, MOBILE_OS_MIN, PAGE_DATES, PLAY_STORE_URL, PLUGINS_URL,
  ROUTES, STACK_URL, STORES_LIVE, STREFAANKIET_PRICING_URL, STREFAANKIET_URL, SUPPORT_URL,
  absolute, esc, formatDate, layout, outputPath, storeVersionNote,
} from './chrome.mjs';
import { buildBlog } from './blog.mjs';
import { copyShowcase } from './showcase.mjs';
import { renderPluginsPage } from './pages/plugins.mjs';
import { renderCampaigns } from './pages/campaigns.mjs';
import { renderMenuOrders } from './pages/menu-orders.mjs';
import { renderNotFound } from './pages/not-found.mjs';
import { renderElections } from './pages/elections.mjs';
import { renderElectionPoland } from './pages/election-research.mjs';
import { renderTemplatesPage } from './pages/templates.mjs';
import { plFew, renderPage as renderThemesPage } from './pages/themes.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const REPO = join(ROOT, '..');
const SITE = join(REPO, 'site');

const readJson = (path) => JSON.parse(readFileSync(join(REPO, path), 'utf8'));

function write(path, html) {
  mkdirSync(dirname(join(SITE, path)), { recursive: true });
  writeFileSync(join(SITE, path), html);
  console.log(`✓ site/${path}`);
}

// ---------- 1–2: otwarte paczki do pobrania ----------
const themes = buildThemes();
copyShowcase(SITE);
const templates = buildTemplates();

/**
 * Zdanie o dostępności aplikacji mobilnej: linki do sklepów włączonych w STORES_LIVE (chrome.mjs),
 * a gdy żaden nie jest włączony — informacja o publikacji i budowaniu ze źródeł.
 */
const MOBILE_T = {
  pl: {
    and: ' i ',
    get: (links) => `Pobierz ją bezpłatnie: ${links}.`,
    pending: (store) => `Wersja w ${store} czeka na publikację.`,
    none: (readme) => `Aplikacja czeka na publikację w App Store i Google Play. Do tego czasu możesz zbudować ją ze źródeł (<a href="${readme}" target="_blank" rel="noopener">instrukcja</a>) albo korzystać z wersji PWA.`,
  },
  en: {
    and: ' and ',
    get: (links) => `Get it for free: ${links}.`,
    pending: (store) => `The ${store} version is waiting to be published.`,
    none: (readme) => `The app is waiting to be published on the App Store and Google Play. Until then you can build it from source (<a href="${readme}" target="_blank" rel="noopener">instructions</a>) or use the PWA.`,
  },
  de: {
    and: ' und ',
    get: (links) => `Kostenlos erhältlich: ${links}.`,
    pending: (store) => `Die Version im ${store} wartet noch auf die Veröffentlichung.`,
    none: (readme) => `Die App wartet auf die Veröffentlichung im App Store und bei Google Play. Bis dahin können Sie sie aus dem Quellcode bauen (<a href="${readme}" target="_blank" rel="noopener">Anleitung, Englisch</a>) oder die PWA nutzen.`,
  },
};

function mobileAvailability(lang) {
  const t = MOBILE_T[lang];
  const live = [['App Store', APP_STORE_URL, STORES_LIVE.appStore], ['Google Play', PLAY_STORE_URL, STORES_LIVE.googlePlay]]
    .filter(([, , isLive]) => isLive)
    .map(([name, url]) => `<a href="${url}" target="_blank" rel="noopener">${name}</a>`);
  if (live.length === 2) return t.get(live.join(t.and));
  if (live.length === 1) return `${t.get(live[0])} ${t.pending(STORES_LIVE.appStore ? 'Google Play' : 'App Store')}`;
  return t.none(`${GITHUB_URL}/blob/main/mobile/${lang === 'pl' ? 'README.md' : 'README.en.md'}`);
}

const APPLE_LOGO = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>';
const PLAY_LOGO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#00d7fe" d="M1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087z"/><path fill="#ffce00" d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594z"/><path fill="#00f076" d="M13.544 10.989l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179z"/><path fill="#ff3a44" d="M13.544 13.056l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54z"/></svg>';

/** Przyciski „Pobierz z App Store / Google Play” (przed publikacją: „wkrótce”, bez linku). */
function storeButtons(lang) {
  const t = {
    pl: { soon: 'Wkrótce w', badge: 'wkrótce', label: 'Aplikacja mobilna', appStore: 'Pobierz z', play: 'Pobierz z' },
    en: { soon: 'Coming soon to', badge: 'soon', label: 'Mobile app', appStore: 'Download on the', play: 'Get it on' },
    de: { soon: 'Bald im', badge: 'bald', label: 'Mobile App', appStore: 'Laden im', play: 'Jetzt bei' },
  }[lang];
  const stores = [
    ['App Store', APP_STORE_URL, APPLE_LOGO, t.appStore, STORES_LIVE.appStore],
    ['Google Play', PLAY_STORE_URL, PLAY_LOGO, t.play, STORES_LIVE.googlePlay],
  ];
  const items = stores.map(([name, url, logo, get, live]) => live
    ? `<a class="store-btn" href="${url}" target="_blank" rel="noopener">${logo}<span><small>${get}</small><b>${name}</b></span></a>`
    : `<span class="store-btn is-soon" aria-label="${esc(`${name} — ${t.badge}`)}">${logo}<span><small>${t.soon}</small><b>${name}</b></span><em>${t.badge}</em></span>`);
  return `<div class="store-buttons" role="group" aria-label="${t.label}">${items.join('')}</div>`;
}

/** Ekrany aplikacji (site/assets/screens/<lang>/ — generuje je site-src/screens.mjs). */
const SCREEN_CAPTIONS = {
  pl: {
    surveys: ['Ankiety i statystyki', 'Liczba odpowiedzi i stan uczestników wybranej ankiety na wykresach.'],
    summary: ['Szczegóły ankiety', 'Podsumowanie odpowiedzi, odsetek ukończonych i tokeny — na żywo z serwera.'],
    list: ['Lista ankiet', 'Wszystkie ankiety instancji z filtrem aktywnych i nieaktywnych.'],
    'link-qr': ['Link, QR i tryb CAPI', 'Udostępnij link, pokaż kod QR i uruchom pętlę wywiadów na tablecie.'],
    templates: ['Biblioteka szablonów', 'Gotowe kwestionariusze PL/EN importowane jednym dotknięciem.'],
    participants: ['Uczestnicy i tokeny', 'Dodawaj respondentów, wysyłaj zaproszenia i przypomnienia.'],
    instances: ['Wiele instancji', 'Profile serwerów LimeSurvey i dziennik wywołań RPC.'],
  },
  en: {
    surveys: ['Surveys and statistics', 'Response counts and participant status of the selected survey in charts.'],
    summary: ['Survey details', 'Response summary, completion rate and tokens — live from the server.'],
    list: ['Survey list', 'Every survey on the instance, filtered by active and inactive.'],
    'link-qr': ['Link, QR and CAPI mode', 'Share the link, show a QR code and run back-to-back interviews on a tablet.'],
    templates: ['Template library', 'Ready-made PL/EN questionnaires imported with one tap.'],
    participants: ['Participants and tokens', 'Add respondents and send invitations and reminders.'],
    instances: ['Many instances', 'LimeSurvey server profiles and the RPC call log.'],
  },
  de: {
    surveys: ['Umfragen und Statistiken', 'Antwortzahlen und Teilnehmerstatus der gewählten Umfrage als Diagramme.'],
    summary: ['Umfragedetails', 'Antwortübersicht, Abschlussquote und Tokens — live vom Server.'],
    list: ['Umfrageliste', 'Alle Umfragen der Instanz, gefiltert nach aktiv und inaktiv.'],
    'link-qr': ['Link, QR-Code und CAPI-Modus', 'Link teilen, QR-Code zeigen und Interviews nacheinander auf dem Tablet führen.'],
    templates: ['Vorlagenbibliothek', 'Fertige Fragebögen (EN/PL) mit einem Tippen importiert.'],
    participants: ['Teilnehmer und Tokens', 'Befragte hinzufügen, Einladungen und Erinnerungen versenden.'],
    instances: ['Mehrere Instanzen', 'LimeSurvey-Serverprofile und das RPC-Aufrufprotokoll.'],
  },
};
/** Aplikacja działa też po niemiecku (od wersji 1.2.0), ale zrzuty mamy tylko PL i EN — niemiecka strona pokazuje angielskie. */
const SCREEN_LANG = { pl: 'pl', en: 'en', de: 'en' };
const screenSrc = (lang, name) => `/assets/screens/${SCREEN_LANG[lang]}/${name}.webp?v=${ASSET_VERSION}`;

/** Telefon w hero: prawdziwe ekrany aplikacji przenikające się co kilka sekund. */
function heroDevice(lang) {
  const shots = ['surveys', 'list', 'templates'];
  const label = { pl: 'Aplikacja LimeControl na telefonie: ', en: 'The LimeControl app on a phone: ', de: 'Die LimeControl-App auf dem Smartphone: ' }[lang];
  const imgs = shots.map((name, i) => `<img src="${screenSrc(lang, name)}" alt="${i ? '' : esc(label + SCREEN_CAPTIONS[lang][name][0])}" width="640" height="1391"${i ? ' loading="lazy" aria-hidden="true"' : ' fetchpriority="high"'} />`).join('\n              ');
  const chips = {
    pl: ['<b>+23</b> nowe odpowiedzi', '<span class="dot"></span> Ankieta aktywna'],
    en: ['<b>+23</b> new responses', '<span class="dot"></span> Survey active'],
    de: ['<b>+23</b> neue Antworten', '<span class="dot"></span> Umfrage aktiv'],
  }[lang];
  return `<div class="device-stage">
          <div class="device device-phone">
            <span class="device-island" aria-hidden="true"></span>
            <div class="device-screen device-slides">
              ${imgs}
            </div>
          </div>
          <div class="float-chip chip-a" aria-hidden="true">${chips[0]}</div>
          <div class="float-chip chip-b" aria-hidden="true">${chips[1]}</div>
        </div>`;
}

/** Galeria „Zobacz aplikację”: przewijany rząd telefonów z podpisami. */
function screenGallery(lang) {
  return Object.entries(SCREEN_CAPTIONS[lang]).map(([name, [title, text]]) => `<figure class="shot">
            <div class="device device-phone device-sm">
              <span class="device-island" aria-hidden="true"></span>
              <div class="device-screen"><img src="${screenSrc(lang, name)}" alt="${esc(title)}" width="640" height="1391" loading="lazy" decoding="async" /></div>
            </div>
            <figcaption><strong>${title}</strong>${text}</figcaption>
          </figure>`).join('\n          ');
}

/** Wartości znaczników {{…}} dostępnych w pages/*.html. */
function tokens(page, lang) {
  return {
    MOBILE_AVAILABILITY: mobileAvailability(lang),
    STORE_BUTTONS: storeButtons(lang),
    /** Uwagi o starszej wersji w sklepach (puste, gdy sklepy są aktualne) — patrz STORE_VERSIONS w chrome.mjs. */
    STORE_VERSION_NOTE: storeVersionNote(lang),
    STORE_VERSION_SHORT: storeVersionNote(lang, 'short'),
    STORE_GERMAN_NOTE: storeVersionNote(lang, 'german'),
    IOS_MIN: MOBILE_OS_MIN.ios,
    ANDROID_MIN: MOBILE_OS_MIN.android,
    /** Data ostatniej zmiany treści tej podstrony (PAGE_DATES): do danych strukturalnych i słownie. */
    PAGE_DATE: PAGE_DATES[page] ?? '',
    PAGE_DATE_TEXT: PAGE_DATES[page] ? formatDate(PAGE_DATES[page], lang) : '',
    HERO_DEVICE: heroDevice(lang),
    SCREEN_GALLERY: screenGallery(lang),
    IPAD_SCREEN: screenSrc(lang, 'ipad-surveys'),
    APP_URL,
    GITHUB_URL,
    STACK_URL,
    PLUGINS_URL,
    AUTHOR_URL,
    STREFAANKIET_URL,
    STREFAANKIET_PRICING_URL,
    CONTACT_EMAIL,
    SUPPORT_URL,
    // adresy podstron w bieżącym języku: {{home}}, {{themes}}, {{templates}}, {{plugins}}, {{docs}}, {{privacy}}
    ...Object.fromEntries(Object.keys(ROUTES).map((route) => [route, ROUTES[route][lang]])),
    VERSION: readJson('package.json').version,
    THEMES_VERSION: themes.cfg.version,
    THEME_COUNT: String(themes.cfg.themes.length),
    /** Polska odmiana po THEME_COUNT: „22 motywy”, „25 motywów”. */
    THEMES_PL: plFew(themes.cfg.themes.length) ? 'motywy' : 'motywów',
    TEMPLATE_COUNT: String(templates.catalog.templates.length),
  };
}

function applyTokens(text, page, lang, file) {
  const values = tokens(page, lang);
  return text.replace(/\{\{([A-Za-z_]+)\}\}/g, (_m, key) => {
    if (!(key in values)) throw new Error(`${file}: nieznany znacznik {{${key}}}`);
    return values[key];
  });
}

function renderFragment(page, lang) {
  const file = join(ROOT, 'pages', `${page}.${lang}.html`);
  const raw = applyTokens(readFileSync(file, 'utf8'), page, lang, file);
  const match = raw.match(/^<!--meta\s*([\s\S]*?)\s*-->\s*/);
  if (!match) throw new Error(`${file}: brak bloku <!--meta … --> na początku pliku`);
  let meta;
  try {
    meta = JSON.parse(match[1]);
  } catch (err) {
    throw new Error(`${file}: nieprawidłowy JSON w bloku meta — ${err.message}`);
  }
  for (const key of ['title', 'description']) if (!meta[key]) throw new Error(`${file}: brak pola „${key}” w bloku meta`);
  return layout({ lang, page, ...meta, body: raw.slice(match[0].length) });
}

// ---------- 3: podstrony ----------
for (const lang of LANGS) {
  for (const page of ['home', 'docs', 'privacy']) write(outputPath(page, lang), renderFragment(page, lang));
  for (const rendered of [
    renderPluginsPage(lang),
    renderCampaigns(lang),
    renderMenuOrders(lang),
    renderElections(lang),
    renderElectionPoland(lang),
    renderThemesPage({ ...themes, templates: templates.catalog.templates, lang }),
    renderTemplatesPage({ ...templates, lang }),
    renderNotFound(lang),
  ]) write(rendered.path, rendered.html);
}

// ---------- 4: blog (artykuły z datą publikacji ≤ dziś), sitemap.xml z wersjami językowymi i llms.txt ----------
buildBlog({ drafts: process.argv.includes('--drafts') });
