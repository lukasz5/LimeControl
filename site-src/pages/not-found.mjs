/**
 * Strona 404 w języku odwiedzającego: site/404.html, site/en/404.html, site/de/404.html.
 * nginx podaje ją z kodem 404 (deploy/nginx-site.conf), pod własnym adresem nie jest dostępna.
 */
import { ROUTES, esc, homeUrl, layout, outputPath } from '../chrome.mjs';

const S = {
  pl: {
    title: 'Nie ma takiej strony — LimeControl',
    description: 'Pod tym adresem nic nie ma. Zobacz wtyczki, motywy i szablony dla LimeSurvey albo zajrzyj do dokumentacji.',
    h1: 'Nie ma takiej strony',
    links: { plugins: 'Wtyczki dla LimeSurvey', themes: 'Motywy ankiet dla LimeSurvey', templates: 'Szablony ankiet', menuOrders: 'Menu QR i zamówienia do stolika', docs: 'Dokumentacja', blog: 'Poradniki' },
    home: 'Strona główna',
  },
  en: {
    title: 'Page not found — LimeControl',
    description: 'There is nothing at this address. Browse the plugins, themes and templates for LimeSurvey, or open the documentation.',
    h1: 'Page not found',
    links: { plugins: 'Plugins for LimeSurvey', themes: 'Survey themes for LimeSurvey', templates: 'Survey templates', menuOrders: 'QR code ordering', docs: 'Documentation', blog: 'Guides' },
    home: 'Home page',
  },
  de: {
    title: 'Seite nicht gefunden — LimeControl',
    description: 'Unter dieser Adresse gibt es nichts. Hier finden Sie Plugins, Designs und Vorlagen für LimeSurvey sowie die Dokumentation.',
    h1: 'Seite nicht gefunden',
    links: { plugins: 'Plugins für LimeSurvey', themes: 'Umfrage-Designs für LimeSurvey', templates: 'Umfragevorlagen', menuOrders: 'QR-Bestellsystem', docs: 'Dokumentation', blog: 'Anleitungen' },
    home: 'Startseite',
  },
};

export function renderNotFound(lang) {
  const s = S[lang];
  const body = `
<main id="main">
  <section class="hero">
    <div class="container">
     <div>
      <h1>${esc(s.h1)}</h1>
      <p class="lead">${esc(s.description)}</p>
      <ul>
${Object.entries(s.links).map(([page, label]) => `        <li><a href="${ROUTES[page][lang]}">${esc(label)}</a></li>`).join('\n')}
      </ul>
      <p><a class="btn btn-primary" href="${homeUrl(lang)}">${esc(s.home)}</a></p>
     </div>
    </div>
  </section>
</main>`;
  return { path: outputPath('notFound', lang), html: layout({ lang, page: 'notFound', robots: 'noindex', title: s.title, description: s.description, body }) };
}
