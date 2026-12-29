// Strona „Wtyczki dla LimeSurvey” — katalog darmowych wtyczek LimeControl i StrefaAnkiet:
// tabela z wersjami i plikami ZIP, karty, pytania oraz porównanie z płatnym kontem StrefaAnkiet.
//   site/wtyczki.html (PL), site/en/plugins.html (EN) i site/de/plugins.html (DE)
import { readFileSync } from 'node:fs';
import { CONTACT_EMAIL, PAGE_DATES, ROUTES, SITE_URL, STREFAANKIET_PRICING_URL, STREFAANKIET_URL, absolute, esc, homeUrl, layout, outputPath } from '../chrome.mjs';
import { campaignsInstaller, campaignsVersion } from './campaigns.mjs';
import { electionRelease } from './election-research.mjs';
import { downloadPanel, jsonQuestionsRelease, jsonQuestionsZip } from './json-questions.mjs';
import { assertMenuOrdersFiles, menuOrdersCard, menuOrdersPanel, menuOrdersRelease, menuOrdersZip } from './menu-orders.mjs';
import { assertMcpFiles, mcpCard, mcpPanel, mcpRelease, mcpZip } from './mcp.mjs';
import { assertParticipantsExportFiles, participantsExportCard, participantsExportPanel, participantsExportRelease, participantsExportZip } from './participants-export.mjs';
import { imageRatingExample, imageRatingVersion, imageRatingZip, showcase } from '../showcase.mjs';
import { numberWord, plFew } from './themes.mjs';
import { suitePanel, suiteZip, surveySuiteRelease } from './survey-suite.mjs';
import { cati, catiDownloads, catiRelease, catiZip } from './cati.mjs';
import { assertStrefaSuiteFiles, strefaAssetUrl, strefaGuideUrl, strefaPanel, strefaSuiteRelease, strefaSumsUrl } from './strefa-suite.mjs';

/** Stan pakietu wtyczek opisany na stronie — zaktualizuj przy nowym wydaniu StrefaAnkiet dla LimeSurvey. */
assertStrefaSuiteFiles();
assertMenuOrdersFiles();
assertMcpFiles();
assertParticipantsExportFiles();
const SUITE = {
  version: strefaSuiteRelease.version,
  testedOn: strefaSuiteRelease.qualifiedOn.join(' i '),
  testedOnEn: strefaSuiteRelease.qualifiedOn.join(' and '),
  testedOnDe: strefaSuiteRelease.qualifiedOn.join(' und '),
  php: strefaSuiteRelease.php,
};
/** Minimalne wydania LimeSurvey z config.xml paczek StrefaAnkiet — starsze wydanie odmówi instalacji. */
const SUITE_MIN = ['6.0', '7.10'];
/** Kotwica zbiorczego panelu pobierania pakietu StrefaAnkiet (ta sama we wszystkich językach). */
const SUITE_DOWNLOAD_ID = 'pobierz-strefaankiet';

/**
 * Dwie grupy na stronie:
 *   group: 'open'   — otwarte wtyczki i narzędzia, działają samodzielnie, bez konta StrefaAnkiet;
 *   group: 'strefa' — wtyczki łączące LimeSurvey z usługami platformy StrefaAnkiet (wymagają konta).
 * `min` — najniższe wydanie LimeSurvey 6 i 7 z config.xml paczki, `ui` — języki panelu wtyczki.
 * Każda karta ma ten sam układ: rodzaj, tytuł, nazwa techniczna, opis, dokładnie trzy punkty
 * i stopka (`where` — gdzie działa / z jaką usługą łączy).
 */
const PLUGINS = [
  {
    ...cati,
    version: catiRelease, testedOn: ['6.17.19', '7.11.0', '7.16.0'], min: ['6.17', '7.11'], ui: ['pl', 'en', 'de'], zip: catiZip, pilot: true,
    purpose: { pl: 'Kolejka wywiadów telefonicznych i oddzwonienia przez własną telefonię', en: 'Telephone interview queue and callbacks through your own phone service', de: 'Warteschlange für Telefoninterviews und Rückrufe über die eigene Telefonie' },
  },
  {
    ...menuOrdersCard,
    version: menuOrdersRelease.version, testedOn: menuOrdersRelease.qualifiedOn, min: ['6.15', '7.10'], ui: ['pl', 'en', 'de'], zip: menuOrdersZip,
    purpose: { pl: 'Menu pod kodem QR i zamówienia z telefonu gościa', en: 'A menu behind a QR code and orders from the guest’s phone', de: 'Speisekarte per QR-Code und Bestellungen vom Smartphone der Gäste' },
    shot: {
      src: { pl: '/menu-orders/img/pl-orders.webp', en: '/menu-orders/img/en-orders.webp', de: '/menu-orders/img/de-orders.webp' }, width: 1600, height: 1075,
      alt: { pl: 'Tablica zamówień w panelu LimeSurvey: numery stolików, pozycje, kwoty i statusy', en: 'The order board in the LimeSurvey admin panel: table numbers, items, amounts and statuses', de: 'Bestellübersicht im LimeSurvey-Admin-Panel: Tischnummern, Positionen, Beträge und Status' },
    },
  },
  {
    ...mcpCard,
    version: mcpRelease.version, testedOn: mcpRelease.qualifiedOn, min: ['6.15', '7.10'], ui: ['pl', 'en', 'de'], zip: mcpZip,
    purpose: { pl: 'Odczyt ankiet i wyników oraz szkice ankiet dla asystentów i agentów AI (MCP)', en: 'Survey results and draft surveys for AI assistants and agents (MCP)', de: 'Umfrageergebnisse und Umfrageentwürfe für KI-Assistenten und KI-Agenten (MCP)' },
  },
  {
    ...participantsExportCard,
    version: participantsExportRelease.version, testedOn: participantsExportRelease.qualifiedOn, min: ['6.5', '7.10'], ui: ['pl', 'en', 'fr', 'de'], zip: participantsExportZip,
    purpose: { pl: 'Uczestnicy wielu ankiet w jednym pliku Excel lub CSV', en: 'Participants of many surveys in one Excel or CSV file', de: 'Teilnehmer mehrerer Umfragen in einer Excel- oder CSV-Datei' },
  },
  {
    id: 'StrefaResponseExport',
    version: SUITE.version, testedOn: strefaSuiteRelease.qualifiedOn, min: SUITE_MIN, ui: ['pl', 'en'], zip: strefaAssetUrl('responses'),
    purpose: { pl: 'Zakodowane odpowiedzi w JSON, bez tokenów i adresów IP', en: 'Coded responses as JSON, without tokens or IP addresses', de: 'Codierte Antworten als JSON, ohne Tokens und IP-Adressen' },
    strefa: { key: 'responses' },
    group: 'open',
    kind: 'plugin',
    title: { pl: 'Eksport odpowiedzi do JSON', en: 'Response export to JSON', de: 'Antwortexport als JSON' },
    lead: {
      pl: 'Udostępnia zakodowane odpowiedzi aktywnej ankiety do analiz — stronicowane i bez technicznych identyfikatorów.',
      en: 'Provides coded responses of an active survey for analysis — paginated and without technical identifiers.',
      de: 'Stellt die codierten Antworten einer aktiven Umfrage für Analysen bereit — seitenweise und ohne technische Kennungen.',
    },
    points: {
      pl: ['Pomija tokeny, adresy IP i adres odsyłający', 'Wymaga uprawnień odczytu i eksportu odpowiedzi do konkretnej ankiety', 'Pobieranie załączników z pytań plikowych'],
      en: ['Skips tokens, IP addresses and the referrer', 'Requires read and export permissions for the specific survey', 'Download of attachments from file-upload questions'],
      de: ['Lässt Tokens, IP-Adressen und den Referrer weg', 'Erfordert Lese- und Exportrechte für die jeweilige Umfrage', 'Download von Anhängen aus Datei-Upload-Fragen'],
    },
    where: { pl: `LimeSurvey (sprawdzone na ${SUITE.testedOn})`, en: `LimeSurvey (tested on ${SUITE.testedOnEn})`, de: `LimeSurvey (getestet mit ${SUITE.testedOnDe})` },
  },
  {
    id: 'StrefaSurveyExchange',
    version: SUITE.version, testedOn: strefaSuiteRelease.qualifiedOn, min: SUITE_MIN, ui: ['pl', 'en'], zip: strefaAssetUrl('exchange'),
    purpose: { pl: 'Kwestionariusz jako plik .lss lub JSON z raportem różnic', en: 'A questionnaire as .lss or JSON with a difference report', de: 'Fragebogen als .lss oder JSON mit Differenzbericht' },
    strefa: { key: 'exchange' },
    group: 'open',
    kind: 'plugin',
    title: { pl: 'Eksport kwestionariusza do LSS i JSON', en: 'Questionnaire export to LSS and JSON', de: 'Fragebogenexport als LSS und JSON' },
    lead: {
      pl: 'Pobiera kwestionariusz z LimeSurvey jako strukturę .lss albo pakiet JSON z mapą pól i raportem różnic.',
      en: 'Downloads a questionnaire from LimeSurvey as an .lss structure or a JSON package with a field map and a difference report.',
      de: 'Lädt einen Fragebogen aus LimeSurvey als .lss-Struktur oder als JSON-Paket mit Feldzuordnung und Differenzbericht herunter.',
    },
    points: {
      pl: ['Eksport struktury (.lss) lub pakietu JSON z mapą kodów pól', 'Lista elementów, których nie da się przenieść — bez cichego upraszczania', 'Ustawienia innych wtyczek są usuwane z eksportu'],
      en: ['Export of the structure (.lss) or a JSON package with a field-code map', 'A list of elements that cannot be transferred — nothing is silently simplified', 'Settings of other plugins are stripped from the export'],
      de: ['Export der Struktur (.lss) oder eines JSON-Pakets mit Feldcode-Zuordnung', 'Eine Liste nicht übertragbarer Elemente — nichts wird stillschweigend vereinfacht', 'Einstellungen anderer Plugins werden aus dem Export entfernt'],
    },
    where: { pl: `LimeSurvey (sprawdzone na ${SUITE.testedOn})`, en: `LimeSurvey (tested on ${SUITE.testedOnEn})`, de: `LimeSurvey (getestet mit ${SUITE.testedOnDe})` },
  },
  {
    id: 'LimeControlJsonQuestions',
    version: jsonQuestionsRelease.version, testedOn: jsonQuestionsRelease.qualifiedOn, min: ['6.15.12', '7.11'], ui: ['pl', 'en', 'de'], zip: jsonQuestionsZip('plugin'),
    purpose: { pl: 'Pytania i tabele budowane z wcześniejszych odpowiedzi', en: 'Questions and tables built from earlier answers', de: 'Fragen und Tabellen auf Basis früherer Antworten' },
    group: 'open',
    kind: 'plugin',
    release: jsonQuestionsRelease,
    title: { pl: 'Pytania zależne JSON', en: 'Dependent JSON questions', de: 'Abhängige JSON-Fragen' },
    lead: {
      pl: 'Buduj kolejne pytania z wcześniejszych odpowiedzi. Po wyborze miast i rodzajów prac ankieta może zebrać liczbę godzin dla każdej pary i poprosić o wyjaśnienie po przekroczeniu progu.',
      en: 'Build follow-up questions from earlier answers. After a respondent chooses cities and activities, ask how many hours they spent on each pair and request an explanation above a threshold.',
      de: 'Bauen Sie Folgefragen auf früheren Antworten auf. Nach der Auswahl von Städten und Tätigkeiten kann die Umfrage für jede Kombination die Stunden erfassen und bei Überschreitung eines Grenzwerts nach dem Grund fragen.',
    },
    points: {
      pl: ['Osobne motywy do wyboru dla każdej pozycji, tabel i pytań uzupełniających', 'Warunki widoczności, wymagalności i komentarza w edytorze wizualnym', 'Jeden blok zajmuje jedno pole odpowiedzi, także w dużych macierzach; eksport CSV w układzie długim ze słownikiem kodów'],
      en: ['Three question themes for per-item choices, tables and follow-ups', 'A visual editor for visibility, required answers and comment rules', 'Each block uses one response field, including large matrices; long-format CSV export with a codebook'],
      de: ['Drei Fragendesigns für die Auswahl je Eintrag, Tabellen und Anschlussfragen', 'Visueller Editor für Sichtbarkeit, Pflichtangaben und Kommentarregeln', 'Jeder Block belegt ein Antwortfeld, auch bei großen Matrizen; CSV-Export im Langformat mit Codebuch'],
    },
    where: {
      pl: `LimeSurvey CE (sprawdzone na ${jsonQuestionsRelease.qualifiedOn.join(', ')})`,
      en: `LimeSurvey CE (tested on ${jsonQuestionsRelease.qualifiedOn.join(', ')})`,
      de: `LimeSurvey CE (getestet mit ${jsonQuestionsRelease.qualifiedOn.join(', ')})`,
    },
  },
  {
    id: 'LimeControlFeedback',
    version: surveySuiteRelease.version, testedOn: surveySuiteRelease.qualifiedOn, min: ['6.15.12', '7.11'], ui: ['pl', 'en'], zip: suiteZip('feedback'),
    purpose: { pl: 'Ankiety CSAT i NPS po zakupie, dostawie i zwrocie', en: 'CSAT and NPS surveys after purchase, delivery and return', de: 'CSAT- und NPS-Umfragen nach Kauf, Lieferung und Rücksendung' },
    group: 'open',
    kind: 'plugin',
    suite: {
      main: 'feedback',
      extras: ['surveys', 'woocommerce', 'prestashop', 'opencart', 'shopify', 'shoper'],
      guide: 'limesurvey-plugins/limecontrol-feedback/README.md',
      install: {
        pl: 'Wgraj ZIP w menedżerze wtyczek, zaimportuj szablony ankiet i zainstaluj konektor swojego sklepu. Kolejkę zaproszeń obsługuje cron LimeSurvey.',
        en: 'Upload the ZIP in Plugin Manager, import the survey templates and install your shop’s connector. The invitation queue runs from the LimeSurvey cron.',
        de: 'Laden Sie die ZIP-Datei im Plugin-Manager hoch, importieren Sie die Umfragevorlagen und installieren Sie den Konnektor Ihres Shops. Die Einladungswarteschlange läuft über den LimeSurvey-Cron.',
      },
      note: {
        pl: 'WooCommerce 8.0, PrestaShop 8.1 i OpenCart 4.1 sprawdzono na lokalnych sklepach. Konektory Shopify i Shoper sprawdzono na odtworzonych odpowiedziach API — próba na koncie sprzedawcy jest jeszcze przed nami.',
        en: 'WooCommerce 8.0, PrestaShop 8.1 and OpenCart 4.1 were tested on local shops. The Shopify and Shoper connectors were tested against replayed API responses — a trial on a merchant account is still to come.',
        de: 'WooCommerce 8.0, PrestaShop 8.1 und OpenCart 4.1 wurden mit lokalen Shops getestet. Die Konnektoren für Shopify und Shoper wurden mit nachgestellten API-Antworten getestet — ein Test mit einem Händlerkonto steht noch aus.',
      },
    },
    title: { pl: 'Opinie klientów sklepu', en: 'Customer feedback for online shops', de: 'Kundenfeedback für Onlineshops' },
    lead: {
      pl: 'Wysyła ankiety po zakupie, po doręczeniu, po czasie użytkowania produktu i po zwrocie — na podstawie zamówień ze sklepu. Raport pokazuje CSAT, NPS i oceny wariantów obok przyczyn zwrotów. Działa samodzielnie albo razem z CRM.',
      en: 'Sends surveys after a purchase, after delivery, after a period of product use and after a return — based on the shop’s orders. The report shows CSAT, NPS and variant ratings next to return reasons. It works on its own or together with the CRM.',
      de: 'Versendet Umfragen nach dem Kauf, nach der Zustellung, nach einer Nutzungsdauer des Produkts und nach einer Rücksendung — auf Basis der Shop-Bestellungen. Der Bericht zeigt CSAT, NPS und Variantenbewertungen neben den Rücksendegründen. Funktioniert eigenständig oder zusammen mit dem CRM.',
    },
    points: {
      pl: ['Konektory WooCommerce, PrestaShop, OpenCart, Shopify i Shoper z podpisanymi zdarzeniami zamówień', 'Jedno zaproszenie na zamówienie i kampanię, minimalny odstęp między kampaniami i rezygnacja z potwierdzeniem', 'Jeśli klient zgodzi się na kontakt, zgłoszenie zwrotu lub niska ocena w ankiecie imiennej tworzy sprawę obsługi — w samej wtyczce albo w CRM'],
      en: ['WooCommerce, PrestaShop, OpenCart, Shopify and Shoper connectors with signed order events', 'One invitation per order and campaign, a minimum gap between campaigns and a confirmed opt-out', 'If the customer agrees to be contacted, a return request or a low rating in a named survey opens a service case — in the plugin itself or in the CRM'],
      de: ['Konnektoren für WooCommerce, PrestaShop, OpenCart, Shopify und Shoper mit signierten Bestellereignissen', 'Eine Einladung pro Bestellung und Kampagne, ein Mindestabstand zwischen Kampagnen und eine bestätigte Abmeldung', 'Stimmt der Kunde einer Kontaktaufnahme zu, eröffnet ein Rücksendewunsch oder eine niedrige Bewertung in einer namentlichen Umfrage einen Servicefall — im Plugin selbst oder im CRM'],
    },
    where: {
      pl: `LimeSurvey CE (sprawdzone na ${surveySuiteRelease.qualifiedOn.join(', ')}) i Twój sklep`,
      en: `LimeSurvey CE (tested on ${surveySuiteRelease.qualifiedOn.join(', ')}) and your shop`,
      de: `LimeSurvey CE (getestet mit ${surveySuiteRelease.qualifiedOn.join(', ')}) und Ihr Shop`,
    },
  },
  {
    id: 'LimeControlBranding',
    version: '1.0.0', testedOn: ['6.15.12'], min: ['6.0', '7.0'], ui: ['pl', 'en', 'de'], zip: '/szablony/pobierz/LimeControlBranding.zip',
    purpose: { pl: 'Logo w nagłówku i stopce oraz kolor marki w motywach LimeControl', en: 'Header and footer logos and a brand colour in the LimeControl themes', de: 'Logos in Kopf- und Fußzeile und eine Markenfarbe in den LimeControl-Designs' },
    group: 'open',
    kind: 'plugin',
    direct: true,
    title: { pl: 'Logotypy i kolor marki w ankiecie', en: 'Logos and brand colour in surveys', de: 'Logos und Markenfarbe in Umfragen' },
    lead: {
      pl: 'Dodaje logo w nagłówku, pasek logotypów partnerów i tekst w stopce ankiety oraz kolor marki — bez edycji szablonów. Przygotowana do motywów LimeControl.',
      en: 'Adds a header logo, a strip of partner logos and footer text to a survey, plus a brand colour — without editing templates. Made for the LimeControl themes.',
      de: 'Ergänzt ein Logo in der Kopfzeile, eine Leiste mit Partnerlogos und Text in der Fußzeile sowie eine Markenfarbe — ohne Vorlagen zu bearbeiten. Gemacht für die LimeControl-Designs.',
    },
    points: {
      pl: ['Logotypy wgrywane prosto z formularza ustawień, z podglądem i tekstem alternatywnym', 'Ustawienia domyślne dla wszystkich ankiet albo własne w każdej ankiecie', 'Kolor marki z automatyczną korektą kontrastu do WCAG 2.2 AA'],
      en: ['Logos uploaded straight from the settings form, with previews and alternative text', 'Defaults for all surveys or separate settings in each survey', 'A brand colour with automatic contrast correction to WCAG 2.2 AA'],
      de: ['Logos direkt im Einstellungsformular hochladen, mit Vorschau und Alternativtext', 'Standardwerte für alle Umfragen oder eigene Einstellungen je Umfrage', 'Eine Markenfarbe mit automatischer Kontrastkorrektur nach WCAG 2.2 AA'],
    },
    where: { pl: 'LimeSurvey 6.x i 7.x, motywy LimeControl', en: 'LimeSurvey 6.x and 7.x, LimeControl themes', de: 'LimeSurvey 6.x und 7.x, LimeControl-Designs' },
    shot: {
      src: '/szablony/img/branding-header.jpg', width: 960, height: 450,
      alt: { pl: 'Nagłówek ankiety z logo instytutu po lewej i logo partnera po prawej', en: 'A survey header (a Polish example) with the institute logo on the left and a partner logo on the right', de: 'Kopfzeile einer Umfrage (Beispiel auf Polnisch) mit dem Logo des Instituts links und einem Partnerlogo rechts' },
    },
    more: {
      href: Object.fromEntries(Object.entries(ROUTES.themes).map(([lang, url]) => [lang, `${url}#branding`])),
      label: { pl: 'Zobacz zrzuty i instrukcję', en: 'See screenshots and instructions', de: 'Screenshots und Anleitung ansehen' },
    },
  },
  {
    id: 'LimeControlImageRating',
    version: imageRatingVersion, testedOn: ['6.15.12', '7.10.0', '7.16.0'], min: ['6.0', '7.0'], ui: ['pl', 'en', 'de'], zip: imageRatingZip,
    purpose: { pl: 'Ocena poszczególnych elementów na zdjęciu produktu', en: 'Rating individual elements of a product picture', de: 'Bewertung einzelner Elemente auf einem Produktbild' },
    group: 'open',
    kind: 'plugin',
    title: { pl: 'Ocena elementów na zdjęciu', en: 'Image rating: rate parts of a picture', de: 'Bildbewertung: Teile eines Bildes bewerten' },
    lead: {
      pl: 'Na obrazie pojawiają się numerowane punkty. Respondent wybiera punkt i ocenia ten element, np. tarczę, pasek albo sprzączkę zegarka. Odpowiedzi zapisuje zwykłe pytanie typu „Tabela”.',
      en: 'Numbered points appear on the picture. The respondent chooses a point and rates that element, for example the dial, strap or buckle of a watch. An ordinary Array question stores the answers.',
      de: 'Auf dem Bild erscheinen nummerierte Punkte. Befragte wählen einen Punkt und bewerten dieses Element, zum Beispiel Zifferblatt, Armband oder Schließe einer Uhr. Die Antworten speichert eine gewöhnliche Matrixfrage.',
    },
    points: {
      pl: ['Edytor wizualny: obraz JPG lub PNG do 5 MB, punkty ustawiane kliknięciem, przeciąganiem lub z klawiatury', 'Nie wymaga motywu LimeControl; sprawdzona także z domyślnym motywem LimeSurvey', 'Bez JavaScriptu, obrazu lub aktywnej wtyczki respondent widzi zwykłą tabelę'],
      en: ['A visual editor: a JPG or PNG picture up to 5 MB, points placed by click, drag or keyboard', 'Needs no LimeControl theme; also checked with the default LimeSurvey theme', 'Without JavaScript, the picture or the active plugin, respondents see the normal table'],
      de: ['Visueller Editor: JPG- oder PNG-Bild bis 5 MB, Punkte per Klick, Ziehen oder Tastatur setzen', 'Kein LimeControl-Design nötig; auch mit dem Standarddesign von LimeSurvey geprüft', 'Ohne JavaScript, Bild oder aktives Plugin sehen Befragte die normale Matrix'],
    },
    where: { pl: 'LimeSurvey 6.x i 7.x; bez tabel z listami rozwijanymi i dwuskalowych', en: 'LimeSurvey 6.x and 7.x; not for dropdown or dual-scale arrays', de: 'LimeSurvey 6.x und 7.x; nicht für Matrizen mit Dropdowns oder zwei Skalen' },
    shot: (lang) => {
      const { webp, width, height } = showcase('image-rating', lang);
      return { src: webp, width, height };
    },
    shotAlt: { pl: 'Pytanie ankiety z ilustracją zegarka: pięć numerowanych punktów, trzy z oceną, a obok skala dla skórzanego paska', en: 'A survey question with an illustration of a watch: five numbered points, three of them rated, and a scale for the leather strap beside it', de: 'Umfragefrage mit der Illustration einer Uhr: fünf nummerierte Punkte, drei davon bewertet, daneben die Skala für das Lederarmband' },
    direct: true,
    example: { href: imageRatingExample, label: { pl: 'Przykładowa ankieta (.lss)', en: 'Example survey (.lss)', de: 'Beispielumfrage (.lss)' } },
    more: {
      href: Object.fromEntries(Object.entries(ROUTES.themes).map(([lang, url]) => [lang, `${url}#image-rating`])),
      label: { pl: 'Zobacz zrzuty i instrukcję', en: 'See screenshots and instructions', de: 'Screenshots und Anleitung ansehen' },
    },
  },
  {
    id: 'LimeControlCampaigns',
    version: campaignsVersion, testedOn: ['6.17.19', '7.11.0', '7.16.0'], min: ['6.17', '7.11'], ui: ['pl', 'en', 'de'], zip: campaignsInstaller,
    purpose: { pl: 'Plan, budżet i pomiar efektów kampanii społecznej', en: 'Plan, budget and results of a community campaign', de: 'Planung, Budget und Wirkungsmessung gesellschaftlicher Kampagnen' },
    group: 'open',
    kind: 'plugin',
    title: 'LimeControl Campaigns',
    lead: {
      pl: 'Wtyczka dla gmin i NGO: kalendarz, zadania i budżet kampanii. Porównaj wyniki ankiet, korzystanie z usługi i koszty w kolejnych latach i pobierz zestawienie w PDF lub CSV.',
      en: 'For municipalities and NGOs: the campaign calendar, tasks and budget. Compare survey results, service use and costs year by year and download the figures as PDF or CSV.',
      de: 'Für Kommunen und NGOs: Termine, Aufgaben und Kosten einer Kampagne. Vergleichen Sie Befragungsergebnisse, Nutzung und Ausgaben über mehrere Jahre und laden Sie den Vergleich als PDF oder CSV herunter.',
    },
    action: { pl: 'Pobierz wtyczkę i zobacz porównanie trzech edycji', en: 'Get the plugin and compare three annual editions', de: 'Plugin herunterladen und drei Kampagnenrunden vergleichen' },
    page: 'campaigns',
  },
  {
    id: 'LimeControlCrm',
    version: surveySuiteRelease.version, testedOn: surveySuiteRelease.qualifiedOn, min: ['6.15.12', '7.11'], ui: ['pl'], zip: suiteZip('crm'),
    purpose: { pl: 'Firmy, kontakty, szanse sprzedaży i sprawy w panelu LimeSurvey', en: 'Companies, contacts, opportunities and cases in the LimeSurvey admin panel', de: 'Firmen, Kontakte, Verkaufschancen und Fälle im LimeSurvey-Admin-Panel' },
    group: 'open',
    kind: 'plugin',
    suite: {
      main: 'crm',
      guide: 'limesurvey-plugins/limecontrol-crm/README.md',
      install: {
        pl: 'Wgraj ZIP w menedżerze wtyczek i aktywuj. Aktywacja tworzy tabele CRM w bazie tej instalacji, a wyłączenie wtyczki zachowuje dane.',
        en: 'Upload the ZIP in Plugin Manager and activate it. Activation creates the CRM tables in this installation’s database; deactivating the plugin keeps the data.',
        de: 'Laden Sie die ZIP-Datei im Plugin-Manager hoch und aktivieren Sie sie. Die Aktivierung legt die CRM-Tabellen in der Datenbank dieser Installation an; beim Deaktivieren bleiben die Daten erhalten.',
      },
    },
    title: { pl: 'CRM dla LimeSurvey: firmy, kontakty i sprawy', en: 'CRM for LimeSurvey: companies, contacts and cases', de: 'CRM für LimeSurvey: Firmen, Kontakte und Fälle' },
    lead: {
      pl: 'Dodaje do panelu LimeSurvey pozycję CRM: firmy, kontakty, szanse sprzedaży, zadania i sprawy klientów. Po wypełnieniu formularza zapytanie z prośbą o kontakt trafia do wskazanego zespołu jako szansa sprzedaży lub sprawa obsługi.',
      en: 'Adds a CRM item to the LimeSurvey admin panel: companies, contacts, sales opportunities, tasks and customer cases. Once the inquiry form is submitted, a request to be contacted reaches the assigned team as a sales opportunity or a service case. The CRM panel is currently in Polish only.',
      de: 'Ergänzt das LimeSurvey-Admin-Panel um den Menüpunkt CRM: Firmen, Kontakte, Verkaufschancen, Aufgaben und Kundenfälle. Nach dem Absenden des Anfrageformulars landet ein Kontaktwunsch beim zugewiesenen Team als Verkaufschance oder Servicefall. Die Oberfläche des CRM ist derzeit nur auf Polnisch verfügbar.',
    },
    points: {
      pl: ['Zespoły oparte na grupach użytkowników LimeSurvey: kierownik widzi zespół, pracownik własne rekordy', 'Lejek sprzedaży, historia zmian i raport kwot osobno dla każdej waluty', 'Import kontaktów z CSV z podglądem duplikatów przed zapisem'],
      en: ['Teams built on LimeSurvey user groups: the manager sees the team, staff see their own records', 'A sales pipeline, change history and a report of amounts per currency', 'Contact import from CSV with a duplicate preview before saving'],
      de: ['Teams auf Basis von LimeSurvey-Benutzergruppen: die Leitung sieht das Team, Mitarbeitende ihre eigenen Datensätze', 'Vertriebstrichter, Änderungsverlauf und Betragsbericht je Währung', 'Kontaktimport aus CSV mit Dublettenvorschau vor dem Speichern'],
    },
    where: {
      pl: `LimeSurvey CE (sprawdzone na ${surveySuiteRelease.qualifiedOn.join(', ')})`,
      en: `LimeSurvey CE (tested on ${surveySuiteRelease.qualifiedOn.join(', ')})`,
      de: `LimeSurvey CE (getestet mit ${surveySuiteRelease.qualifiedOn.join(', ')})`,
    },
  },
  {
    id: 'LimeControlCrmDesk',
    version: surveySuiteRelease.version, testedOn: surveySuiteRelease.qualifiedOn, min: ['6.15.12', '7.11'], ui: ['pl', 'en'], zip: suiteZip('crmDesk'),
    purpose: { pl: 'Rozszerzenie CRM: oferty z PDF, poczta zespołu i kalendarz zadań', en: 'An add-on to the CRM: quotes with a PDF, team mail and a task calendar', de: 'Erweiterung zum CRM: Angebote mit PDF, Team-Postfach und Aufgabenkalender' },
    group: 'open',
    kind: 'plugin',
    suite: {
      main: 'crmDesk',
      guide: 'limesurvey-plugins/limecontrol-crm-desk/README.md',
      install: {
        pl: 'Najpierw zainstaluj i aktywuj CRM, potem wgraj ten ZIP. Pocztę pobiera cykliczne polecenie konsoli LimeSurvey.',
        en: 'Install and activate the CRM first, then upload this ZIP. Mail is fetched by a scheduled LimeSurvey console command.',
        de: 'Installieren und aktivieren Sie zuerst das CRM, dann laden Sie diese ZIP-Datei hoch. E-Mails holt ein regelmäßig ausgeführter LimeSurvey-Konsolenbefehl ab.',
      },
    },
    title: { pl: 'Oferty, skrzynka zespołu i kalendarz', en: 'Quotes, team inbox and calendar', de: 'Angebote, Team-Postfach und Kalender' },
    lead: {
      pl: 'Rozszerzenie CRM dla handlowców i obsługi klienta: oferty w kolejnych wersjach z PDF, korespondencja ze wspólnej skrzynki przypisywana do spraw i terminy zadań w prywatnym kalendarzu.',
      en: 'A CRM extension for sales and customer service: quotes in successive versions with a PDF, mail from a shared inbox assigned to cases, and task deadlines in a private calendar feed.',
      de: 'Eine CRM-Erweiterung für Vertrieb und Kundenservice: Angebote in aufeinanderfolgenden Versionen mit PDF, E-Mails aus einem gemeinsamen Postfach, die Fällen zugeordnet werden, und Aufgabentermine in einem privaten Kalender-Feed.',
    },
    points: {
      pl: ['Wersje oferty z pozycjami, walutą, PDF i zapisaną decyzją klienta', 'Poczta z IMAP przez TLS (tylko odczyt) lub z katalogu Maildir, bez załączników', 'Subskrypcja ICS własnych zadań; nowy adres unieważnia poprzedni'],
      en: ['Quote versions with line items, currency, a PDF and the customer’s recorded decision', 'Mail from IMAP over TLS (read-only) or a Maildir folder, without attachments', 'An ICS subscription to your own tasks; a new address revokes the previous one'],
      de: ['Angebotsversionen mit Positionen, Währung, PDF und erfasster Kundenentscheidung', 'E-Mails per IMAP über TLS (nur lesend) oder aus einem Maildir-Ordner, ohne Anhänge', 'ICS-Abonnement der eigenen Aufgaben; eine neue Adresse macht die vorherige ungültig'],
    },
    where: {
      pl: `LimeSurvey CE z wtyczką CRM (sprawdzone na ${surveySuiteRelease.qualifiedOn.join(', ')})`,
      en: `LimeSurvey CE with the CRM plugin (tested on ${surveySuiteRelease.qualifiedOn.join(', ')})`,
      de: `LimeSurvey CE mit dem CRM-Plugin (getestet mit ${surveySuiteRelease.qualifiedOn.join(', ')})`,
    },
  },
  {
    id: 'LimeControlElectionPolls',
    version: electionRelease.version, testedOn: ['6.17.19', '7.11.0', '7.16.0'], min: ['6.17', '7.11'], ui: ['pl'], zip: `${electionRelease.directory}${electionRelease.zip}`,
    purpose: { pl: 'Kalendarz, zadania, budżet i trasy kampanii wyborczej', en: 'Calendar, tasks, budget and routes for an election campaign', de: 'Kalender, Aufgaben, Budget und Routen für den Wahlkampf' },
    group: 'open',
    kind: 'plugin',
    title: 'LimeControl Elections',
    lead: {
      pl: 'Kalendarz, zadania, budżet i trasy zespołu w jednym planerze. Na mapie wyników wcześniejszych wyborów centrala widzi wydarzenia i trasy udostępnione przez lokalne sztaby.',
      en: 'A shared planner for the team’s calendar, tasks, budget and routes. Headquarters can view events and routes shared by local teams on a map of past election results. The planner interface is in Polish.',
      de: 'Kalender, Aufgaben, Budget und Routen in einem Wahlkampfplaner. Auf der Karte mit früheren Wahlergebnissen sieht die Zentrale Veranstaltungen und Routen, die örtliche Teams freigegeben haben. Die Bedienoberfläche ist auf Polnisch.',
    },
    action: { pl: 'Zobacz planer kampanii', en: 'Explore the campaign planner', de: 'Zum Wahlkampfplaner' },
    page: 'election',
  },
  {
    id: 'StrefaConverters',
    version: SUITE.version, testedOn: null, min: null, ui: null, zip: strefaAssetUrl('converters'),
    purpose: { pl: 'Konwersja kwestionariuszy i odpowiedzi z wiersza poleceń', en: 'Converts questionnaires and responses on the command line', de: 'Konvertiert Fragebögen und Antworten auf der Kommandozeile' },
    strefa: { key: 'converters', tool: true },
    group: 'open',
    kind: 'cli',
    title: { pl: 'Konwertery LSS, JSON i CSV', en: 'LSS, JSON and CSV converters', de: 'Konverter für LSS, JSON und CSV' },
    lead: {
      pl: 'Niezależne narzędzia do konwersji kwestionariuszy i odpowiedzi — przydatne przy migracjach i archiwizacji.',
      en: 'Standalone tools for converting questionnaires and responses — useful for migrations and archiving.',
      de: 'Eigenständige Werkzeuge zum Konvertieren von Fragebögen und Antworten — nützlich für Migrationen und Archivierung.',
    },
    points: {
      pl: ['LSS ↔ JSON z kontrolą sumy SHA-256', 'Odpowiedzi z JSON, CSV i eksportu VV', 'Zachowuje kody z zerami wiodącymi (np. 001) jako tekst'],
      en: ['LSS ↔ JSON with a SHA-256 checksum', 'Responses from JSON, CSV and the VV export', 'Keeps codes with leading zeros (e.g. 001) as text'],
      de: ['LSS ↔ JSON mit SHA-256-Prüfsumme', 'Antworten aus JSON, CSV und dem VV-Export', 'Behält Codes mit führenden Nullen (z. B. 001) als Text'],
    },
    where: { pl: 'Wiersz poleceń, poza LimeSurvey', en: 'The command line, outside LimeSurvey', de: 'Kommandozeile, außerhalb von LimeSurvey' },
  },
  {
    id: 'StrefaInvitationRelay',
    version: SUITE.version, testedOn: strefaSuiteRelease.qualifiedOn, min: SUITE_MIN, ui: ['pl', 'en'], zip: strefaAssetUrl('relay'),
    purpose: { pl: 'Zaproszenia i przypomnienia przez zarządzany Amazon SES', en: 'Invitations and reminders through managed Amazon SES', de: 'Einladungen und Erinnerungen über verwaltetes Amazon SES' },
    strefa: { key: 'relay', account: true },
    group: 'strefa',
    kind: 'plugin',
    title: { pl: 'Wysyłki przez Amazon SES', en: 'Mailing through Amazon SES', de: 'Versand über Amazon SES' },
    lead: {
      pl: 'Zaproszenia i przypomnienia LimeSurvey wysyłane kanałem Amazon SES Twojej firmy w StrefieAnkiet — bez zmiany sposobu pracy z uczestnikami.',
      en: 'LimeSurvey invitations and reminders sent through your company’s Amazon SES channel in StrefaAnkiet — without changing how you work with participants.',
      de: 'Einladungen und Erinnerungen aus LimeSurvey, verschickt über den Amazon-SES-Kanal Ihres Unternehmens in StrefaAnkiet — ohne die Arbeit mit Teilnehmern zu ändern.',
    },
    points: {
      pl: ['Odbiorcy, tokeny i treści zostają w LimeSurvey', 'Potwierdzenia doręczeń, odbicia i skargi w historii wysyłek; ochrona przed podwójną wysyłką', 'Klucze AWS pozostają po stronie platformy'],
      en: ['Recipients, tokens and content stay in LimeSurvey', 'Delivery confirmations, bounces and complaints in the mailing history; protection against duplicate sending', 'AWS keys stay on the platform side'],
      de: ['Empfänger, Tokens und Inhalte bleiben in LimeSurvey', 'Zustellbestätigungen, Bounces und Beschwerden im Versandverlauf; Schutz vor doppeltem Versand', 'AWS-Schlüssel bleiben auf der Plattformseite'],
    },
    where: { pl: 'Zarządzany Amazon SES', en: 'Managed Amazon SES', de: 'Verwaltetes Amazon SES' },
  },
  {
    id: 'StrefaWorkspace',
    version: SUITE.version, testedOn: strefaSuiteRelease.qualifiedOn, min: SUITE_MIN, ui: ['pl', 'en'], zip: strefaAssetUrl('workspace'),
    purpose: { pl: 'Przejście z ankiety do badania na platformie StrefaAnkiet', en: 'Opens the linked StrefaAnkiet study from the survey menu', de: 'Öffnet die verknüpfte StrefaAnkiet-Studie aus dem Umfragemenü' },
    strefa: { key: 'workspace', account: true },
    group: 'strefa',
    kind: 'plugin',
    title: { pl: 'Skróty do badania w menu ankiety', en: 'Study shortcuts in the survey menu', de: 'Verknüpfungen zur Studie im Umfragemenü' },
    lead: {
      pl: 'Łączy ankietę LimeSurvey z badaniem w StrefieAnkiet i dodaje do menu ankiety skróty do całego warsztatu.',
      en: 'Links a LimeSurvey survey to a study in StrefaAnkiet and adds shortcuts to the whole workspace to the survey menu.',
      de: 'Verknüpft eine LimeSurvey-Umfrage mit einer Studie in StrefaAnkiet und ergänzt das Umfragemenü um Verknüpfungen zum gesamten Arbeitsbereich.',
    },
    points: {
      pl: ['Realizacja CAWI, CATI i CAPI, wyniki, analizy, respondenci i zespół — z poziomu ankiety', 'Jawne mapowanie numeru ankiety (SID) na badanie', 'Linki nie nadają uprawnień — obowiązują role z platformy'],
      en: ['CAWI, CATI and CAPI fieldwork, results, analyses, respondents and team — from within the survey', 'An explicit mapping of the survey ID (SID) to a study', 'Links grant no permissions — the platform roles still apply'],
      de: ['CAWI-, CATI- und CAPI-Feldarbeit, Ergebnisse, Analysen, Befragte und Team — direkt aus der Umfrage', 'Eine explizite Zuordnung der Umfrage-ID (SID) zu einer Studie', 'Links vergeben keine Rechte — es gelten die Rollen der Plattform'],
    },
    where: { pl: 'Przestrzeń zespołu w StrefieAnkiet', en: 'The team workspace in StrefaAnkiet', de: 'Team-Arbeitsbereich in StrefaAnkiet' },
  },
  {
    id: 'StrefaResearch',
    version: SUITE.version, testedOn: strefaSuiteRelease.qualifiedOn, min: SUITE_MIN, ui: ['pl', 'en'], zip: strefaAssetUrl('research'),
    purpose: { pl: 'Przydziały CAPI, kolejka CATI i analiza odpowiedzi', en: 'CAPI assignments, CATI queue and response analysis', de: 'CAPI-Zuteilungen, CATI-Warteschlange und Antwortanalyse' },
    strefa: { key: 'research', account: true },
    group: 'strefa',
    kind: 'plugin',
    title: { pl: 'Realizacja CATI i CAPI, analizy', en: 'CATI and CAPI fieldwork, analysis', de: 'CATI- und CAPI-Feldarbeit, Analyse' },
    lead: {
      pl: 'Panel pracy badawczej osadzony w LimeSurvey: przydziały ankieterów, koordynacja rozmów telefonicznych i analiza odpowiedzi.',
      en: 'A research workspace embedded in LimeSurvey: interviewer assignments, telephone fieldwork coordination and response analysis.',
      de: 'Ein in LimeSurvey eingebetteter Forschungsarbeitsplatz: Interviewer-Zuteilungen, Koordination der Telefonfeldarbeit und Antwortanalyse.',
    },
    points: {
      pl: ['CAPI: przydziały, cele i terminy dla ankieterów; wywiad w natywnej ankiecie LimeSurvey', 'CATI: próba, kolejka spraw, przydziały, oddzwonienia i kwoty próby w jednym widoku', 'Analiza: wersje zbiorów danych, słownik zmiennych, analizy w R, raporty'],
      en: ['CAPI: assignments, targets and deadlines for interviewers; the interview runs in the native LimeSurvey survey', 'CATI: sample, case queue, assignments, callbacks and sample quotas in one view', 'Analysis: dataset versions, variable dictionary, analyses in R, reports'],
      de: ['CAPI: Zuteilungen, Ziele und Fristen für Interviewer; das Interview läuft in der nativen LimeSurvey-Umfrage', 'CATI: Stichprobe, Fallwarteschlange, Zuteilungen, Rückrufe und Stichprobenquoten in einer Ansicht', 'Analyse: Datensatzversionen, Variablenverzeichnis, Analysen in R, Berichte'],
    },
    where: { pl: 'Telefonia VoIP (CATI), praca w terenie (CAPI), analizy', en: 'VoIP telephony (CATI), fieldwork (CAPI), analysis', de: 'VoIP-Telefonie (CATI), Feldarbeit (CAPI), Analyse' },
  },
];

const THEME_COUNT = JSON.parse(readFileSync(new URL('../../limesurvey-themes/themes.json', import.meta.url), 'utf8')).themes.length;

/** Liczby w tekstach liczymy z katalogu, żeby po dodaniu wtyczki nie trzeba było ich poprawiać. */
const ALL = PLUGINS.filter((p) => p.kind === 'plugin');
const N = ALL.length;
const FREE = ALL.filter((p) => p.group === 'open').length;
const LINKED = { pl: ['', 'Jedna', 'Dwie', 'Trzy', 'Cztery'], en: ['', 'One', 'Two', 'Three', 'Four'], de: ['', 'Eines', 'Zwei', 'Drei', 'Vier'] };
const linked = (lang) => LINKED[lang][N - FREE];

const S = {
  pl: {
    title: 'Darmowe wtyczki dla LimeSurvey: pobierz CRM, CATI i inne',
    description: 'Wtyczki GPL dla LimeSurvey 6 i 7: CRM, wywiady CATI, eksport odpowiedzi, menu z zamówieniami, opinie klientów. Pobierz ZIP, większość działa bez konta.',
    ogDescription: 'CRM, wywiady telefoniczne CATI, eksport odpowiedzi, menu z zamówieniami i opinie klientów sklepu. Otwarty kod na licencji GPL, większość wtyczek działa bez konta.',
    ogTitle: 'Darmowe wtyczki dla LimeSurvey 6 i 7 — pobierz ZIP',
    eyebrow: 'Darmowe wtyczki dla LimeSurvey',
    h1: 'Wtyczki dla LimeSurvey. <span class="lime">Darmowe, z otwartym kodem</span>.',
    lead: `${N} wtyczek i jedno narzędzie wiersza poleceń dla LimeSurvey 6 i 7: CRM, wywiady telefoniczne CATI, eksport odpowiedzi i uczestników, połączenie z systemami AI, pytania zależne od wcześniejszych odpowiedzi, menu z zamówieniami, opinie klientów sklepu, ocena elementów na zdjęciu i logo w ankiecie. Pobierasz plik ZIP i wgrywasz go w menedżerze wtyczek. <strong>${FREE} wtyczek działa bez konta i bez rejestracji.</strong> ${linked('pl')} łączą ankietę z płatną platformą StrefaAnkiet: wysyłką przez Amazon SES, telefonią VoIP i pracą ankieterów w terenie.`,
    ctaDownload: 'Zobacz wszystkie wtyczki',
    ctaPricing: 'Cennik StrefaAnkiet',
    meta: ['Licencja GPL-2.0 lub nowsza', 'LimeSurvey CE 6 i 7 na własnym serwerze', `${FREE} z ${N} wtyczek bez konta`, 'Instalacja z pliku ZIP'],
    ids: { list: 'lista', plugins: 'wtyczki', strefa: 'strefaankiet', faq: 'pytania', install: 'instalacja', modes: 'tryby', compare: 'porownanie', connect: 'limecontrol' },
    ctaInstall: 'Jak zainstalować',
    listName: 'Darmowe wtyczki dla LimeSurvey',
    listEyebrow: 'Lista wtyczek',
    listH: 'Wszystkie wtyczki w jednej tabeli',
    listP: 'Wszystkie paczki są na licencji GPL-2.0 lub nowszej. Kolumna „Wymagany LimeSurvey” podaje najniższe wydanie linii 6 i 7 (w starszym instalacja zostanie odrzucona) oraz wydania Community Edition, na których testowaliśmy wtyczkę.',
    filter: {
      search: 'Szukaj wtyczki', placeholder: 'np. eksport, CRM, telefon', category: 'Kategoria', all: 'Wszystkie',
      account: 'Konto StrefaAnkiet', accountAny: 'Dowolnie', accountNo: 'Bez konta', accountYes: 'Wymaga konta',
      ui: 'Język panelu', uiAny: 'Dowolny', uiNames: { pl: 'polski', en: 'angielski', de: 'niemiecki', fr: 'francuski' },
      count: 'Wyniki: {n} z {total}', empty: 'Żadna wtyczka nie pasuje do tych kryteriów.', reset: 'Wyczyść filtry',
    },
    listHead: ['Wtyczka', 'Do czego służy', 'Wersja', 'Wymagany LimeSurvey', 'Język panelu', 'Konto StrefaAnkiet', 'Pobierz'],
    listYes: 'tak', listNo: 'nie', listPilot: 'pilotaż', listOutside: 'działa poza LimeSurvey',
    listMin: (a, b) => `od ${a} lub od ${b}`, listTested: 'sprawdzona na', listNoUi: 'wiersz poleceń',
    zipLabel: (name) => `Pobierz ${name} (ZIP)`,
    directZip: 'Pobierz wtyczkę (ZIP)',
    faqEyebrow: 'Pytania i odpowiedzi',
    faqH: 'Pytania o wtyczki',
    faq: [
      ['Jak zainstalować wtyczkę w LimeSurvey?', 'Pobierz plik ZIP i nie rozpakowuj go. W LimeSurvey CE otwórz <em>Konfiguracja → Wtyczki</em>, kliknij <em>Prześlij i zainstaluj</em>, wskaż plik i potwierdź, a potem aktywuj wtyczkę na liście. Potrzebujesz globalnego uprawnienia „Ustawienia i wtyczki” z prawem aktualizacji. Jeśli nie widzisz przycisku, wgrywanie wtyczek mógł wyłączyć administrator serwera. Przy pytaniach zależnych JSON zaimportuj jeszcze motywy pytań.'],
      ['Czy wtyczki działają w LimeSurvey Cloud?', 'W LimeSurvey Cloud nie wgrasz własnej wtyczki. Według <a href="https://www.limesurvey.org/manual/Plugin_manager" rel="noopener">instrukcji LimeSurvey</a> wtyczki innych autorów są tam możliwe tylko w planie Corporate. Nasze paczki sprawdzamy na LimeSurvey Community Edition na własnym serwerze.'],
      ['Z którą wersją LimeSurvey działają?', 'Z LimeSurvey CE 6 i 7, ale od różnych wydań. Pakiet StrefaAnkiet działa od 6.0 i 7.10, ocena elementów na zdjęciu i logotypy od 6.0 i 7.0, eksport uczestników od 6.5 i 7.10, opinie klientów, pytania zależne i CRM od 6.15.12 i 7.11, menu z zamówieniami i połączenie z systemami AI od 6.15 i 7.10, a CATI, Elections i Campaigns od 6.17 i 7.11. Starsze wydania LimeSurvey odmówią instalacji. Wydania, na których testowaliśmy, podaje <a href="#lista">tabela</a>.'],
      ['Czy wtyczki są naprawdę darmowe?', `Tak. Kod jest na licencji GPL-2.0 lub nowszej: możesz go używać także komercyjnie, zmieniać i przekazywać dalej na warunkach tej licencji. Płatne jest <a href="#strefaankiet">konto StrefaAnkiet</a>, którego potrzebują trzy wtyczki, a przy CATI połączenia rozlicza Twój operator.`],
      ['Czy w LimeSurvey można prowadzić wywiady telefoniczne (CATI)?', 'Tak, z <a href="#LimeControlCati">wtyczką CATI</a>. Koordynator wybiera próbę z uczestników ankiety, a ankieter pobiera sprawę, dzwoni i zapisuje odpowiedzi w zwykłym kwestionariuszu. Rozmowy idą przez Twój softphone, Twilio albo DIDWW. To wydanie pilotażowe 0.1.0, więc przed badaniem wykonaj próbne połączenia u swojego operatora.'],
      ['Czy LimeSurvey można połączyć z CRM?', '<a href="#LimeControlCrm">Wtyczka CRM</a> dodaje firmy, kontakty, szanse sprzedaży i sprawy do samego panelu LimeSurvey, a zapytanie z formularza trafia do wskazanego zespołu. Jeśli masz już inny CRM, odpowiedzi pobierzesz przez <a href="/blog/api-limesurvey-remotecontrol-2.html">API RemoteControl 2</a>.'],
      ['Jak wyeksportować uczestników wielu ankiet LimeSurvey do jednego pliku?', 'Zainstaluj <a href="#LimeControlParticipantsExport">wtyczkę do eksportu uczestników</a>, otwórz <em>Eksport uczestników</em> w górnym menu, zaznacz ankiety i pobierz plik Excel lub CSV. Bez wtyczki możesz wyeksportować każdą listę osobno i połączyć pliki w Excelu albo pobrać je skryptem przez <a href="/blog/api-limesurvey-remotecontrol-2.html">API RemoteControl 2</a>. Plik zawiera dane osobowe i, jeśli nie odznaczysz tej kolumny, kody dostępu do ankiet.'],
      ['Jak połączyć LimeSurvey z systemem AI?', 'Zainstaluj <a href="#LimeControlMcp">wtyczkę LimeControl MCP</a>, utwórz token dla wybranych ankiet i wpisz adres serwera oraz token w kliencie MCP. Asystent lub agent AI odczyta strukturę ankiety i statystyki, a pojedyncze odpowiedzi tylko wtedy, gdy na to pozwolisz. Za osobną zgodą przygotuje też szkic ankiety, który sprawdza i aktywuje człowiek. Dane, które token udostępnia, trafiają do podłączonego systemu AI, dlatego najpierw sprawdź, gdzie je przetwarza. Do aktywacji ankiet i wysyłki zaproszeń z zewnętrznego systemu służy wbudowane w LimeSurvey <a href="https://www.limesurvey.org/manual/RemoteControl_2_API" rel="noopener">API RemoteControl 2</a>.'],
      ['Co wtyczki zmieniają w bazie LimeSurvey?', 'Wtyczki z pakietu StrefaAnkiet, eksport uczestników, ocena elementów na zdjęciu i logotypy nie dodają własnych tabel. Punkty na zdjęciu zapisują się w atrybucie pytania, a obraz w plikach ankiety. CRM z rozszerzeniem, CATI, opinie klientów, menu z zamówieniami, połączenie z systemami AI, Elections i Campaigns zakładają własne tabele w tej samej bazie. Przed instalacją i aktualizacją zrób kopię zapasową bazy.'],
    ],
    modesEyebrow: 'Tryby realizacji',
    modesH: 'Jedna ankieta, trzy sposoby zbierania odpowiedzi',
    modesP: 'Kwestionariusz i odpowiedzi pozostają w LimeSurvey. Zmienia się tylko to, kto i jak prowadzi wywiad.',
    modes: [
      ['CAWI', 'Ankieta internetowa', 'Respondent wypełnia ankietę sam, z linku lub zaproszenia e-mail. To natywny tryb LimeSurvey — w LimeControl aktywujesz ankietę, wysyłasz zaproszenia i śledzisz wyniki.', 'Darmowe w LimeControl'],
      ['CATI', 'Wywiad telefoniczny', 'Ankieter pobiera sprawę, dzwoni i zapisuje odpowiedzi. LimeControl CATI obsługuje konto telefoniczne organizacji. Usługi telefonii zarządzanej oferuje StrefaAnkiet.', 'Własna telefonia lub usługa StrefaAnkiet'],
      ['CAPI', 'Wywiad bezpośredni', 'Ankieter prowadzi wywiad na tablecie lub telefonie. Platforma dodaje przydziały z celami i terminami, potwierdzanie wywiadów oraz aplikację ankietera do pracy bez sieci.', 'Darmowa wtyczka + konto StrefaAnkiet'],
      ['Mixed-mode', 'Łączenie trybów', 'Jedno badanie realizowane kilkoma kanałami, ze wspólnymi kwotami, jednym zbiorem danych i analizą w R.', 'Konto StrefaAnkiet'],
    ],
    openEyebrow: 'Otwarte wtyczki',
    openH: 'Darmowe wtyczki dla LimeSurvey, które działają bez konta',
    openP: 'Instalujesz je w swoim LimeSurvey i używasz bez rejestracji i bez limitu czasu. Każda wtyczka to osobna paczka ZIP, więc wybierasz tylko te, których potrzebujesz. Wyjątek: oferty, skrzynka i kalendarz wymagają aktywnej wtyczki CRM.',
    strefaEyebrow: 'Wtyczki StrefaAnkiet',
    strefaH: 'Wtyczki łączące LimeSurvey z platformą StrefaAnkiet',
    strefaP: 'Wtyczki są darmowe i mają otwarty kod, ale do działania potrzebują konta StrefaAnkiet. Respondent nadal wypełnia tę samą ankietę LimeSurvey — platforma dokłada wysyłkę, realizację wywiadów i analizy.',
    groupTag: { open: 'Bez konta', strefa: 'Konto StrefaAnkiet' },
    kind: { plugin: 'Wtyczka dla LimeSurvey', cli: 'Narzędzie wiersza poleceń' },
    whereLabel: { open: 'Środowisko', strefa: 'Integracja' },
    sharedNote: 'Wtyczki z pakietu nie dodają własnych tabel do bazy LimeSurvey.',
    releaseReady: () => `<strong>Pakiet StrefaAnkiet ${SUITE.version}.</strong> Stabilne wydanie sześciu wtyczek i narzędzi na licencji GPL-2.0 lub nowszej, sprawdzone na LimeSurvey CE ${SUITE.testedOn} (PHP ${SUITE.php}+). Pobierz pojedyncze wtyczki z kart powyżej albo wybierz z listy:`,
    suiteFiles: { guide: 'Instrukcja instalacji i konfiguracji', sums: 'Sumy kontrolne SHA256SUMS' },
    compareEyebrow: 'Co jest darmowe, a co płatne',
    compareH: 'Co jest darmowe, a co wymaga konta StrefaAnkiet',
    compareP: 'Zacznij od tego, co darmowe. Konto StrefaAnkiet dołączasz, gdy badanie potrzebuje infrastruktury i zespołu. Telefonia, masowe wysyłki, transkrypcja i AI na platformie wymagają osobnej konfiguracji i mają własne warunki rozliczenia.',
    compareHead: ['Potrzeba', 'Bezpłatnie — LimeControl i wtyczki', 'Płatnie — konto i usługi StrefaAnkiet'],
    compare: [
      ['Zarządzanie ankietami z telefonu', 'Aplikacja na iOS, Androida i web: aktywacja, harmonogram, uczestnicy, eksport', '—'],
      ['Wygląd ankiety', `<a href="${ROUTES.themes.pl}">${numberWord('pl', THEME_COUNT)} ${plFew(THEME_COUNT) ? 'motywy' : 'motywów'} WCAG 2.2 AA</a> (w tym CATI, CAPI i dwa ciemne) oraz wtyczki do logotypów i oceny elementów na zdjęciu`, '—'],
      ['Gotowe kwestionariusze', `<a href="${ROUTES.templates.pl}">25 szablonów PL/EN</a>, w tym szkielety CATI i CAPI oraz szablony branżowe`, 'Biblioteka szablonów badań i raportów'],
      ['Połączenie LimeSurvey z platformą', 'Wtyczki: instalacja, aktualizacje i kod źródłowy', 'Konto organizacji z rolami zespołu'],
      ['Wysyłka zaproszeń', 'Poczta LimeSurvey, harmonogram zaproszeń i przypomnień w LimeControl', 'Zarządzany Amazon SES: nadawca we własnej domenie, potwierdzenia doręczeń, odbicia i skargi'],
      ['Wywiady telefoniczne', `<a href="${ROUTES.themes.pl}#cati">Motyw CATI</a>, <a href="${ROUTES.templates.pl}#wywiad-cati">szkielet wywiadu</a> i <a href="#LimeControlCati">panel LimeControl CATI</a> z kolejką oraz oddzwonieniami przez własną telefonię`, 'Kolejka spraw, przydziały, oddzwonienia, telefon VoIP w przeglądarce, serwer VoIP, nagrania'],
      ['Wywiady terenowe', 'Motyw CAPI i pętla wywiadów na tablecie (online)', 'Przydziały i cele ankieterów, potwierdzanie wywiadów, aplikacja do pracy bez sieci'],
      ['Kwoty i kontrola jakości', 'Natywne kwoty LimeSurvey', 'Kwoty łączone między trybami, kontrola jakości wywiadów'],
      ['Analiza wyników', 'Podsumowania i wykresy, eksport CSV / Excel / JSON, konwertery', 'Wersjonowane zbiory, analizy w R, raporty PDF i DOCX'],
      ['Serwer ankiet', 'Zestawy Docker do samodzielnej instalacji', `<a href="${homeUrl('pl', 'hosting')}">Wdrożenie i utrzymanie serwera ankietowego</a> przez strefabadan.pl`],
    ],
    connectEyebrow: 'Połączenie z LimeControl',
    connectH: 'Postęp wywiadów CATI i CAPI w aplikacji LimeControl',
    connectP: 'Jeśli ankieta jest powiązana z badaniem w StrefieAnkiet, LimeControl pokaże przy niej stan realizacji — bez otwierania panelu.',
    connectList: [
      '<strong>CAPI</strong> — ukończone wywiady, przydziały ankieterów i ich postęp względem celu.',
      '<strong>CATI</strong> — liczba spraw w kolejce, sprawy bez przydziału i sprawy wymagające uwagi.',
      '<strong>Tylko odczyt</strong> — aplikacja niczego nie zmienia w badaniu; potrzebuje klucza dostępu z zakresami <code>fieldwork.read</code> i <code>cati.read</code>.',
      '<strong>Klucz zostaje u Ciebie</strong> — jest trzymany wyłącznie w pamięci otwartej karty, tak jak hasła do LimeSurvey.',
    ],
    connectCta: 'Jak połączyć konto',
    ctaH: 'Planujesz badanie CATI lub CAPI?',
    ctaP: 'Opisz badanie — liczbę wywiadów, tryby i terminy. Odpowiemy, co zrobisz darmowymi narzędziami, a gdzie przyda się konto StrefaAnkiet.',
    mailSubject: 'Wtyczki dla LimeSurvey',
    footerNote: 'StrefaAnkiet i LimeControl są rozwijane przez <a href="https://strefabadan.pl" rel="noopener">strefabadan.pl</a>.',
  },
  en: {
    title: 'Free plugins for LimeSurvey: download CATI, export, QR menu',
    description: 'GPL plugins for LimeSurvey 6 and 7: CATI phone interviews, response export, dependent questions, QR menu ordering, shop feedback. Most need no account.',
    ogDescription: 'CATI phone interviews, response export, dependent questions, QR menu ordering and shop feedback. Open source under the GPL, and most plugins work without an account.',
    ogTitle: 'Free plugins for LimeSurvey 6 and 7 — download the ZIP',
    eyebrow: 'Free plugins for LimeSurvey',
    h1: 'Plugins for LimeSurvey. <span class="lime">Free and open source</span>.',
    lead: `${N} plugins and one command-line tool for LimeSurvey 6 and 7: CATI phone interviews, response and participant export, a connection to AI systems, questions built from earlier answers, QR menu ordering, shop feedback, image rating, survey branding and a CRM (Polish interface). Download a ZIP file and upload it in the plugin manager. <strong>${FREE} plugins work without an account or sign-up.</strong> ${linked('en')} connect a survey to the paid StrefaAnkiet platform for Amazon SES mailing, VoIP telephony and interviewer fieldwork.`,
    ctaDownload: 'See all plugins',
    ctaPricing: 'StrefaAnkiet pricing',
    meta: ['GPL-2.0-or-later licence', 'Self-hosted LimeSurvey CE 6 and 7', `${FREE} of ${N} plugins need no account`, 'Install from a ZIP file'],
    ids: { list: 'list', plugins: 'plugins', strefa: 'strefaankiet', faq: 'questions', install: 'installation', modes: 'modes', compare: 'compare', connect: 'limecontrol' },
    ctaInstall: 'How to install',
    listName: 'Free plugins for LimeSurvey',
    listEyebrow: 'Plugin list',
    listH: 'All plugins at a glance',
    listP: 'Every package is licensed under GPL-2.0-or-later. “Required LimeSurvey” gives the lowest release of the 6 and 7 lines — LimeSurvey refuses to install the plugin on an older one — and the Community Edition releases we tested it on.',
    filter: {
      search: 'Search plugins', placeholder: 'e.g. export, CRM, phone', category: 'Category', all: 'All',
      account: 'StrefaAnkiet account', accountAny: 'Any', accountNo: 'Not needed', accountYes: 'Required',
      ui: 'Interface language', uiAny: 'Any', uiNames: { pl: 'Polish', en: 'English', de: 'German', fr: 'French' },
      count: 'Results: {n} of {total}', empty: 'No plugin matches these criteria.', reset: 'Clear filters',
    },
    listHead: ['Plugin', 'What it does', 'Version', 'Required LimeSurvey', 'Interface language', 'StrefaAnkiet account', 'Download'],
    listYes: 'yes', listNo: 'no', listPilot: 'pilot', listOutside: 'runs outside LimeSurvey',
    listMin: (a, b) => `${a}+ or ${b}+`, listTested: 'tested on', listNoUi: 'command line',
    zipLabel: (name) => `Download ${name} (ZIP)`,
    directZip: 'Download plugin (ZIP)',
    faqEyebrow: 'Questions and answers',
    faqH: 'Plugin questions',
    faq: [
      ['How do I install a plugin in LimeSurvey?', 'Download the ZIP file and do not unpack it. In LimeSurvey CE open <em>Configuration → Plugins</em>, click <em>Upload &amp; install</em>, choose the file and confirm, then activate the plugin in the list. You need the global permission “Settings &amp; Plugins” with update rights. If the button is missing, the server administrator may have disabled plugin uploads. For the dependent JSON questions, also import the question themes.'],
      ['Do the plugins work on LimeSurvey Cloud?', 'You cannot upload your own plugins to LimeSurvey Cloud. According to the <a href="https://www.limesurvey.org/manual/Plugin_manager" rel="noopener">LimeSurvey manual</a>, third-party plugins are only possible there with the Corporate plan. We test our packages on a self-hosted LimeSurvey Community Edition.'],
      ['Which LimeSurvey versions are supported?', 'LimeSurvey CE 6 and 7, with different minimum releases. The StrefaAnkiet suite needs 6.0 or 7.10; image rating and branding 6.0 or 7.0; participant export 6.5 or 7.10; shop feedback, dependent questions and the CRM 6.15.12 or 7.11; menu ordering and the AI connection 6.15 or 7.10; CATI, Elections and Campaigns 6.17 or 7.11. LimeSurvey refuses to install a plugin on an older release. The <a href="#list">table</a> shows the releases we tested.'],
      ['Are the plugins really free?', 'Yes. The code is licensed under GPL-2.0-or-later: you may use it commercially, change it and pass it on under the terms of that licence. What costs money is the <a href="#strefaankiet">StrefaAnkiet account</a> that three plugins need, and with CATI your carrier bills the calls.'],
      ['Can LimeSurvey run telephone interviews (CATI)?', 'Yes, with the <a href="#LimeControlCati">CATI plugin</a>. A coordinator draws the sample from the survey participants; the interviewer claims a case, calls and enters answers in the regular questionnaire. Calls go through your softphone, Twilio or DIDWW. This is pilot release 0.1.0, so make test calls with your carrier before the study starts.'],
      ['Can I use LimeSurvey with a CRM?', 'The <a href="#LimeControlCrm">CRM plugin</a> adds companies, contacts, opportunities and cases to the LimeSurvey admin panel itself, and an inquiry form sends requests to the assigned team. The CRM panel itself is currently in Polish only. If you already have another CRM, you can fetch responses through the <a href="/en/blog/limesurvey-api-remotecontrol-2.html">RemoteControl 2 API</a>.'],
      ['How do I export participants of many LimeSurvey surveys to one file?', 'Install the <a href="#LimeControlParticipantsExport">participant export plugin</a>, open <em>Participant export</em> in the top menu, select the surveys and download an Excel or CSV file. Without the plugin you can export each list separately and combine the files in Excel, or fetch them with a script through the <a href="/en/blog/limesurvey-api-remotecontrol-2.html">RemoteControl 2 API</a>. The file contains personal data and, unless you clear that column, survey access codes.'],
      ['How do I connect LimeSurvey to an AI system?', 'Install the <a href="#LimeControlMcp">LimeControl MCP plugin</a>, create a token for the surveys you choose, and enter the server address and the token in your MCP client. The AI assistant or agent can then read the survey structure and statistics, and single responses only if you allow it. With a separate consent it can also prepare a draft survey, which a person reviews and activates. The data the token opens is sent to the AI system you connect, so check first where that system processes it. To activate surveys and send invitations from another system, use the <a href="https://www.limesurvey.org/manual/RemoteControl_2_API" rel="noopener">RemoteControl 2 API</a> built into LimeSurvey.'],
      ['What do the plugins change in the LimeSurvey database?', 'The StrefaAnkiet suite, participant export, image rating and branding add no tables of their own. Image rating keeps its points in a question attribute and the picture among the survey files. The CRM and its add-on, CATI, shop feedback, menu ordering, the AI connection, Elections and Campaigns create their own tables in the same database. Back up the database before you install or update a plugin.'],
    ],
    modesEyebrow: 'Fieldwork modes',
    modesH: 'One survey, three ways to collect responses',
    modesP: 'The questionnaire and the responses stay in LimeSurvey. Only who conducts the interview, and how, changes.',
    modes: [
      ['CAWI', 'Web survey', 'Respondents complete the survey themselves, from a link or an email invitation. This is the native LimeSurvey mode — in LimeControl you activate the survey, send invitations and follow the results.', 'Free in LimeControl'],
      ['CATI', 'Telephone interview', 'Interviewers claim cases, make calls and enter answers. LimeControl CATI uses your organisation’s phone account. StrefaAnkiet offers managed telephony.', 'Your own phone service or StrefaAnkiet telephony'],
      ['CAPI', 'Face-to-face interview', 'An interviewer conducts the interview on a tablet or phone. The platform adds assignments with targets and deadlines, interview confirmation and an interviewer app that works offline.', 'Free plugin + StrefaAnkiet account'],
      ['Mixed-mode', 'Combining modes', 'One study run through several channels, with shared quotas, one dataset and analysis in R.', 'StrefaAnkiet account'],
    ],
    openEyebrow: 'Open plugins',
    openH: 'Free plugins for LimeSurvey, no account needed',
    openP: 'Install them in your own LimeSurvey and use them without signing up and with no time limit. Each plugin is a separate ZIP, so you take only what you need. One exception: quotes, inbox and calendar require the CRM plugin to be active.',
    strefaEyebrow: 'StrefaAnkiet plugins',
    strefaH: 'Plugins that connect LimeSurvey to StrefaAnkiet',
    strefaP: 'The plugins are free and open source, but they need a StrefaAnkiet account to work. Respondents still complete the same LimeSurvey survey — the platform adds mailing, interview fieldwork and analysis.',
    groupTag: { open: 'No account', strefa: 'StrefaAnkiet account' },
    kind: { plugin: 'Plugin for LimeSurvey', cli: 'Command-line tool' },
    whereLabel: { open: 'Environment', strefa: 'Integration' },
    sharedNote: 'The suite’s plugins do not add their own tables to the LimeSurvey database.',
    releaseReady: () => `<strong>StrefaAnkiet suite ${SUITE.version}.</strong> A stable release of six plugins and tools under the GPL-2.0-or-later licence, tested on LimeSurvey CE ${SUITE.testedOnEn} (PHP ${SUITE.php}+). Download individual plugins from the cards above or pick from the list:`,
    suiteFiles: { guide: 'Installation and configuration guide', sums: 'SHA256SUMS checksums' },
    compareEyebrow: 'What is free and what is paid',
    compareH: 'What is free and what needs a StrefaAnkiet account',
    compareP: 'Start with what is free. Add a StrefaAnkiet account when a study needs infrastructure and a team. Telephony, bulk mailing, transcription and AI on the platform need separate configuration and have their own billing terms.',
    compareHead: ['Need', 'Free — LimeControl and the plugins', 'Paid — StrefaAnkiet account and services'],
    compare: [
      ['Managing surveys from a phone', 'The iOS, Android and web app: activation, scheduling, participants, export', '—'],
      ['Survey look', `<a href="${ROUTES.themes.en}">${numberWord('en', THEME_COUNT)} WCAG 2.2 AA themes</a> (including CATI, CAPI and two dark ones) and plugins for logos and image rating`, '—'],
      ['Ready-made questionnaires', `<a href="${ROUTES.templates.en}">25 EN/PL templates</a>, including CATI and CAPI skeletons and industry templates`, 'A library of study and report templates'],
      ['Connecting LimeSurvey to the platform', 'The plugins: installation, updates and source code', 'An organisation account with team roles'],
      ['Sending invitations', 'LimeSurvey mail, scheduled invitations and reminders in LimeControl', 'Managed Amazon SES: a sender on your own domain, delivery confirmations, bounces and complaints'],
      ['Telephone interviews', `The <a href="${ROUTES.themes.en}#cati">CATI theme</a>, an <a href="${ROUTES.templates.en}#wywiad-cati">interview skeleton</a> and the <a href="#LimeControlCati">LimeControl CATI panel</a> with a queue and callbacks through your own phone account`, 'Case queue, assignments, callbacks, in-browser VoIP phone, VoIP server, recordings'],
      ['Field interviews', 'The CAPI theme and the interview loop on a tablet (online)', 'Interviewer assignments and targets, interview confirmation, an offline app'],
      ['Quotas and quality control', 'Native LimeSurvey quotas', 'Quotas shared across modes, interview quality control'],
      ['Analysing results', 'Summaries and charts, CSV / Excel / JSON export, converters', 'Versioned datasets, analyses in R, PDF and DOCX reports'],
      ['Survey server', 'Docker kits for installing it yourself', `<a href="${homeUrl('en', 'hosting')}">Survey server deployment and maintenance</a> by strefabadan.pl`],
    ],
    connectEyebrow: 'Connecting with LimeControl',
    connectH: 'CATI and CAPI fieldwork progress in the LimeControl app',
    connectP: 'If a survey is linked to a study in StrefaAnkiet, LimeControl shows its fieldwork status — without opening the panel.',
    connectList: [
      '<strong>CAPI</strong> — completed interviews, interviewer assignments and their progress against the target.',
      '<strong>CATI</strong> — the number of cases in the queue, unassigned cases and cases that need attention.',
      '<strong>Read-only</strong> — the app changes nothing in the study; it needs an access key with the <code>fieldwork.read</code> and <code>cati.read</code> scopes.',
      '<strong>The key stays with you</strong> — it is kept only in the memory of the open tab, just like LimeSurvey passwords.',
    ],
    connectCta: 'How to connect your account',
    ctaH: 'Planning a CATI or CAPI study?',
    ctaP: 'Describe the study — the number of interviews, the modes and the dates. We will tell you what the free tools can do and where a StrefaAnkiet account helps.',
    mailSubject: 'Plugins for LimeSurvey',
    footerNote: 'StrefaAnkiet and LimeControl are developed by <a href="https://strefabadan.pl" rel="noopener">strefabadan.pl</a>.',
  },
  de: {
    title: 'Plugins für LimeSurvey kostenlos herunterladen: CATI & mehr',
    description: 'GPL-Plugins für LimeSurvey 6 und 7: CATI-Interviews, Antwortexport, abhängige Fragen, QR-Speisekarte und Shop-Feedback. ZIP-Download, meist ohne Konto.',
    ogDescription: 'CATI-Telefoninterviews, Antwortexport, abhängige Fragen, QR-Speisekarte mit Bestellung und Shop-Feedback. Open Source unter der GPL, die meisten Plugins laufen ohne Konto.',
    ogTitle: 'Kostenlose Plugins für LimeSurvey 6 und 7 — ZIP-Download',
    eyebrow: 'Kostenlose Plugins für LimeSurvey',
    h1: 'Plugins für LimeSurvey. <span class="lime">Kostenlos und Open Source</span>.',
    lead: `${N} Plugins und ein Kommandozeilen-Werkzeug für LimeSurvey 6 und 7: CATI-Telefoninterviews, Antwort- und Teilnehmerexport, Anbindung an KI-Systeme, Fragen auf Basis früherer Antworten, QR-Speisekarte mit Bestellung, Shop-Feedback, Bildbewertung, Logos in der Umfrage und ein CRM (Oberfläche auf Polnisch). Sie laden eine ZIP-Datei herunter und installieren sie im Plugin-Manager. <strong>${FREE} Plugins laufen ohne Konto und ohne Registrierung.</strong> ${linked('de')} verbinden die Umfrage mit der kostenpflichtigen Plattform StrefaAnkiet: Versand über Amazon SES, VoIP-Telefonie und Feldarbeit.`,
    ctaDownload: 'Alle Plugins ansehen',
    ctaPricing: 'Preise von StrefaAnkiet',
    meta: ['Lizenz GPL-2.0 oder neuer', 'LimeSurvey CE 6 und 7 auf eigenem Server', `${FREE} von ${N} Plugins ohne Konto`, 'Installation per ZIP-Datei'],
    ids: { list: 'liste', plugins: 'plugins', strefa: 'strefaankiet', faq: 'fragen', install: 'installation', modes: 'modi', compare: 'vergleich', connect: 'limecontrol' },
    ctaInstall: 'Installationsanleitung',
    listName: 'Kostenlose Plugins für LimeSurvey',
    listEyebrow: 'Plugin-Liste',
    listH: 'Alle Plugins auf einen Blick',
    listP: 'Alle Pakete stehen unter der Lizenz GPL-2.0 oder neuer. „Benötigtes LimeSurvey“ nennt die Mindestversion der Reihen 6 und 7 — ältere Versionen verweigern die Installation — und die Versionen der Community Edition, mit denen wir das Plugin getestet haben.',
    filter: {
      search: 'Plugin suchen', placeholder: 'z. B. Export, CRM, Telefon', category: 'Kategorie', all: 'Alle',
      account: 'StrefaAnkiet-Konto', accountAny: 'Beliebig', accountNo: 'Ohne Konto', accountYes: 'Konto erforderlich',
      ui: 'Sprache der Oberfläche', uiAny: 'Beliebig', uiNames: { pl: 'Polnisch', en: 'Englisch', de: 'Deutsch', fr: 'Französisch' },
      count: 'Ergebnisse: {n} von {total}', empty: 'Kein Plugin entspricht diesen Kriterien.', reset: 'Filter zurücksetzen',
    },
    listHead: ['Plugin', 'Zweck', 'Version', 'Benötigtes LimeSurvey', 'Sprache der Oberfläche', 'StrefaAnkiet-Konto', 'Download'],
    listYes: 'ja', listNo: 'nein', listPilot: 'Pilot', listOutside: 'läuft außerhalb von LimeSurvey',
    listMin: (a, b) => `ab ${a} oder ab ${b}`, listTested: 'getestet mit', listNoUi: 'Kommandozeile',
    zipLabel: (name) => `${name} herunterladen (ZIP)`,
    directZip: 'Plugin herunterladen (ZIP)',
    faqEyebrow: 'Fragen und Antworten',
    faqH: 'Fragen zu den Plugins',
    faq: [
      ['Wie installiere ich ein Plugin in LimeSurvey?', 'Laden Sie die ZIP-Datei herunter und entpacken Sie sie nicht. Öffnen Sie in LimeSurvey CE <em>Konfiguration → Plugins</em>, klicken Sie auf <em>Hochladen &amp; installieren</em>, wählen Sie die Datei und bestätigen Sie. Aktivieren Sie das Plugin anschließend in der Liste. Sie brauchen die globale Berechtigung „Einstellungen &amp; Plugins“ mit Aktualisierungsrecht. Fehlt die Schaltfläche, hat die Serveradministration das Hochladen von Plugins möglicherweise deaktiviert. Für die abhängigen JSON-Fragen importieren Sie zusätzlich die Fragendesigns.'],
      ['Funktionieren die Plugins in der LimeSurvey Cloud?', 'In der LimeSurvey Cloud können Sie keine eigenen Plugins hochladen. Laut <a href="https://www.limesurvey.org/manual/Plugin_manager" rel="noopener">LimeSurvey-Handbuch</a> sind Plugins von Drittanbietern dort nur im Corporate-Tarif möglich. Wir testen unsere Pakete mit einer selbst gehosteten LimeSurvey Community Edition.'],
      ['Welche LimeSurvey-Versionen werden unterstützt?', 'LimeSurvey CE 6 und 7, mit unterschiedlichen Mindestversionen. Das StrefaAnkiet-Paket benötigt 6.0 oder 7.10, Bildbewertung und Logos 6.0 oder 7.0, der Teilnehmerexport 6.5 oder 7.10, Shop-Feedback, abhängige Fragen und CRM 6.15.12 oder 7.11, die Speisekarte und die KI-Anbindung 6.15 oder 7.10, CATI, Elections und Campaigns 6.17 oder 7.11. Ältere Versionen verweigern die Installation. Die getesteten Versionen stehen in der <a href="#liste">Tabelle</a>.'],
      ['Sind die Plugins wirklich kostenlos?', 'Ja. Der Code steht unter der Lizenz GPL-2.0 oder neuer: Sie dürfen ihn auch kommerziell nutzen, ändern und zu den Bedingungen dieser Lizenz weitergeben. Kostenpflichtig ist das <a href="#strefaankiet">StrefaAnkiet-Konto</a>, das drei Plugins benötigen; bei CATI rechnet Ihr Telefonanbieter die Gespräche ab.'],
      ['Sind mit LimeSurvey Telefoninterviews (CATI) möglich?', 'Ja, mit dem <a href="#LimeControlCati">CATI-Plugin</a>. Die Koordination stellt die Stichprobe aus den Umfrageteilnehmenden zusammen; Interviewer übernehmen einen Fall, rufen an und erfassen die Antworten im normalen Fragebogen. Telefoniert wird über Ihr Softphone, Twilio oder DIDWW. Es handelt sich um die Pilotversion 0.1.0: Führen Sie vor der Studie Testanrufe mit Ihrem Anbieter durch.'],
      ['Lässt sich LimeSurvey mit einem CRM verbinden?', 'Das <a href="#LimeControlCrm">CRM-Plugin</a> ergänzt Firmen, Kontakte, Verkaufschancen und Fälle direkt im LimeSurvey-Admin-Panel; Anfragen aus einem Formular gehen an das zugewiesene Team. Die Oberfläche des CRM gibt es derzeit nur auf Polnisch. Nutzen Sie bereits ein anderes CRM, rufen Sie Antworten über die <a href="/de/blog/limesurvey-api-remotecontrol-2.html">RemoteControl-2-API</a> ab.'],
      ['Wie exportiere ich Teilnehmer mehrerer LimeSurvey-Umfragen in eine Datei?', 'Installieren Sie das <a href="#LimeControlParticipantsExport">Plugin für den Teilnehmerexport</a>, öffnen Sie <em>Teilnehmerexport</em> im oberen Menü, wählen Sie die Umfragen aus und laden Sie eine Excel- oder CSV-Datei herunter. Ohne das Plugin exportieren Sie jede Liste einzeln und führen die Dateien in Excel zusammen, oder Sie rufen sie per Skript über die <a href="/de/blog/limesurvey-api-remotecontrol-2.html">RemoteControl-2-API</a> ab. Die Datei enthält personenbezogene Daten und, wenn Sie diese Spalte nicht abwählen, Zugangscodes zu den Umfragen.'],
      ['Wie verbinde ich LimeSurvey mit einem KI-System?', 'Installieren Sie das <a href="#LimeControlMcp">Plugin LimeControl MCP</a>, erstellen Sie ein Token für die gewünschten Umfragen und tragen Sie Serveradresse und Token in Ihrem MCP-Client ein. Der KI-Assistent oder KI-Agent liest dann Struktur und Statistiken der Umfrage, einzelne Antworten nur, wenn Sie es erlauben. Mit gesonderter Erlaubnis bereitet er auch einen Umfrageentwurf vor, den ein Mensch prüft und aktiviert. Die freigegebenen Daten gehen an das angebundene KI-System; prüfen Sie daher vorher, wo es sie verarbeitet. Zum Aktivieren von Umfragen und zum Versand von Einladungen aus einem anderen System dient die in LimeSurvey enthaltene <a href="https://www.limesurvey.org/manual/RemoteControl_2_API" rel="noopener">API RemoteControl 2</a>.'],
      ['Was ändern die Plugins an der LimeSurvey-Datenbank?', 'Die Plugins des StrefaAnkiet-Pakets, der Teilnehmerexport, die Bildbewertung und das Logo-Plugin legen keine eigenen Tabellen an. Die Punkte der Bildbewertung stehen in einem Frageattribut, das Bild liegt bei den Umfragedateien. CRM samt Erweiterung, CATI, Shop-Feedback, Speisekarte, KI-Anbindung, Elections und Campaigns legen eigene Tabellen in derselben Datenbank an. Sichern Sie die Datenbank vor jeder Installation und jedem Update.'],
    ],
    modesEyebrow: 'Erhebungsmodi',
    modesH: 'Eine Umfrage, drei Wege zu Antworten',
    modesP: 'Fragebogen und Antworten bleiben in LimeSurvey. Es ändert sich nur, wer das Interview führt und wie.',
    modes: [
      ['CAWI', 'Online-Umfrage', 'Befragte füllen die Umfrage selbst aus, über einen Link oder eine E-Mail-Einladung. Das ist der native Modus von LimeSurvey — in LimeControl aktivieren Sie die Umfrage, versenden Einladungen und verfolgen die Ergebnisse.', 'Kostenlos in LimeControl'],
      ['CATI', 'Telefoninterview', 'Interviewer übernehmen Fälle, rufen an und erfassen Antworten. LimeControl CATI nutzt das Telefoniekonto der Organisation. StrefaAnkiet bietet verwaltete Telefonie an.', 'Eigene Telefonie oder Dienst von StrefaAnkiet'],
      ['CAPI', 'Persönliches Interview', 'Ein Interviewer führt das Interview auf Tablet oder Smartphone. Die Plattform ergänzt Zuteilungen mit Zielen und Fristen, die Bestätigung von Interviews und eine Interviewer-App, die offline funktioniert.', 'Kostenloses Plugin + StrefaAnkiet-Konto'],
      ['Mixed-Mode', 'Modi kombinieren', 'Eine Studie über mehrere Kanäle, mit gemeinsamen Quoten, einem Datensatz und Analyse in R.', 'StrefaAnkiet-Konto'],
    ],
    openEyebrow: 'Offene Plugins',
    openH: 'Kostenlose Plugins für LimeSurvey, die ohne Konto laufen',
    openP: 'Sie installieren sie in Ihrem eigenen LimeSurvey und nutzen sie ohne Registrierung und ohne zeitliche Begrenzung. Jedes Plugin ist ein eigenes ZIP-Paket, Sie nehmen also nur, was Sie brauchen. Eine Ausnahme: Angebote, Postfach und Kalender setzen das aktive CRM-Plugin voraus.',
    strefaEyebrow: 'StrefaAnkiet-Plugins',
    strefaH: 'Plugins, die LimeSurvey mit StrefaAnkiet verbinden',
    strefaP: 'Die Plugins sind kostenlos und Open Source, benötigen aber ein StrefaAnkiet-Konto. Befragte füllen weiterhin dieselbe LimeSurvey-Umfrage aus — die Plattform ergänzt Versand, Feldarbeit und Analysen.',
    groupTag: { open: 'Ohne Konto', strefa: 'StrefaAnkiet-Konto' },
    kind: { plugin: 'Plugin für LimeSurvey', cli: 'Kommandozeilen-Werkzeug' },
    whereLabel: { open: 'Umgebung', strefa: 'Integration' },
    sharedNote: 'Die Plugins des Pakets legen keine eigenen Tabellen in der LimeSurvey-Datenbank an.',
    releaseReady: () => `<strong>StrefaAnkiet-Paket ${SUITE.version}.</strong> Eine stabile Version von sechs Plugins und Werkzeugen unter der Lizenz GPL-2.0 oder neuer, getestet mit LimeSurvey CE ${SUITE.testedOnDe} (PHP ${SUITE.php}+). Laden Sie einzelne Plugins über die Karten oben herunter oder wählen Sie aus der Liste:`,
    suiteFiles: { guide: 'Installations- und Konfigurationsanleitung (EN)', sums: 'Prüfsummen SHA256SUMS' },
    compareEyebrow: 'Was kostenlos ist und was nicht',
    compareH: 'Was kostenlos ist und was ein StrefaAnkiet-Konto braucht',
    compareP: 'Beginnen Sie mit dem, was kostenlos ist. Ein StrefaAnkiet-Konto kommt dazu, wenn eine Studie Infrastruktur und ein Team braucht. Telefonie, Massenversand, Transkription und KI auf der Plattform erfordern eine eigene Konfiguration und haben eigene Abrechnungsbedingungen.',
    compareHead: ['Bedarf', 'Kostenlos — LimeControl und die Plugins', 'Kostenpflichtig — StrefaAnkiet-Konto und Dienste'],
    compare: [
      ['Umfragen vom Smartphone verwalten', 'Die App für iOS, Android und Web: Aktivierung, Zeitplan, Teilnehmer, Export', '—'],
      ['Aussehen der Umfrage', `<a href="${ROUTES.themes.de}">${numberWord('de', THEME_COUNT)} Designs nach WCAG 2.2 AA</a> (darunter CATI, CAPI und zwei dunkle) sowie Plugins für Logos und Bildbewertung`, '—'],
      ['Fertige Fragebögen', `<a href="${ROUTES.templates.de}">25 Vorlagen (EN/PL)</a>, darunter Gerüste für CATI und CAPI sowie Branchenvorlagen`, 'Eine Bibliothek mit Studien- und Berichtsvorlagen'],
      ['LimeSurvey mit der Plattform verbinden', 'Die Plugins: Installation, Updates und Quellcode', 'Ein Organisationskonto mit Teamrollen'],
      ['Einladungen versenden', 'LimeSurvey-Mail, geplante Einladungen und Erinnerungen in LimeControl', 'Verwaltetes Amazon SES: Absender in der eigenen Domain, Zustellbestätigungen, Bounces und Beschwerden'],
      ['Telefoninterviews', `Das <a href="${ROUTES.themes.de}#cati">CATI-Design</a>, ein <a href="${ROUTES.templates.de}#wywiad-cati">Interviewgerüst</a> und das <a href="#LimeControlCati">LimeControl-CATI-Panel</a> mit Warteschlange und Rückrufen über die eigene Telefonie`, 'Fallwarteschlange, Zuteilungen, Rückrufe, VoIP-Telefon im Browser, VoIP-Server, Aufzeichnungen'],
      ['Feldinterviews', 'Das CAPI-Design und die Interview-Schleife auf dem Tablet (online)', 'Zuteilungen und Ziele für Interviewer, Bestätigung von Interviews, eine Offline-App'],
      ['Quoten und Qualitätskontrolle', 'Native LimeSurvey-Quoten', 'Modusübergreifende Quoten, Qualitätskontrolle der Interviews'],
      ['Ergebnisse analysieren', 'Übersichten und Diagramme, Export als CSV / Excel / JSON, Konverter', 'Versionierte Datensätze, Analysen in R, Berichte als PDF und DOCX'],
      ['Umfrageserver', 'Docker-Kits zur eigenen Installation', `<a href="${homeUrl('de', 'hosting')}">Einrichtung und Betreuung eines Umfrageservers</a> durch strefabadan.pl`],
    ],
    connectEyebrow: 'Verbindung mit LimeControl',
    connectH: 'CATI- und CAPI-Feldfortschritt in der LimeControl-App',
    connectP: 'Ist eine Umfrage mit einer Studie in StrefaAnkiet verknüpft, zeigt LimeControl deren Feldstatus — ohne das Panel zu öffnen.',
    connectList: [
      '<strong>CAPI</strong> — abgeschlossene Interviews, Interviewer-Zuteilungen und ihr Fortschritt gegenüber dem Ziel.',
      '<strong>CATI</strong> — die Zahl der Fälle in der Warteschlange, nicht zugeteilte Fälle und Fälle, die Aufmerksamkeit brauchen.',
      '<strong>Nur lesend</strong> — die App ändert nichts an der Studie; sie braucht einen Zugangsschlüssel mit den Scopes <code>fieldwork.read</code> und <code>cati.read</code>.',
      '<strong>Der Schlüssel bleibt bei Ihnen</strong> — er liegt nur im Speicher des geöffneten Tabs, genau wie LimeSurvey-Passwörter.',
    ],
    connectCta: 'So verbinden Sie Ihr Konto',
    ctaH: 'Sie planen eine CATI- oder CAPI-Studie?',
    ctaP: 'Beschreiben Sie die Studie — Zahl der Interviews, Modi und Termine. Wir sagen Ihnen, was die kostenlosen Werkzeuge leisten und wo ein StrefaAnkiet-Konto hilft.',
    mailSubject: 'Plugins für LimeSurvey',
    footerNote: 'StrefaAnkiet und LimeControl werden von <a href="https://strefabadan.pl" rel="noopener">strefabadan.pl</a> entwickelt.',
  },
};

/** Kategorie filtra nad tabelą (kolejność = kolejność przycisków). Każda wtyczka należy do dokładnie jednej. */
const CATEGORIES = [
  { id: 'fieldwork', label: { pl: 'Realizacja badań', en: 'Fieldwork', de: 'Feldarbeit' }, plugins: ['LimeControlCati', 'StrefaInvitationRelay', 'StrefaWorkspace', 'StrefaResearch'] },
  { id: 'data', label: { pl: 'Eksport i integracje', en: 'Export and integrations', de: 'Export und Integrationen' }, plugins: ['LimeControlMcp', 'LimeControlParticipantsExport', 'StrefaResponseExport', 'StrefaSurveyExchange', 'StrefaConverters'] },
  { id: 'questionnaire', label: { pl: 'Pytania i wygląd', en: 'Questions and design', de: 'Fragen und Design' }, plugins: ['LimeControlJsonQuestions', 'LimeControlBranding', 'LimeControlImageRating'] },
  { id: 'customers', label: { pl: 'Klienci i sprzedaż', en: 'Customers and sales', de: 'Kunden und Verkauf' }, plugins: ['LimeControlMenuOrders', 'LimeControlFeedback', 'LimeControlCrm', 'LimeControlCrmDesk'] },
  { id: 'campaigns', label: { pl: 'Kampanie i wybory', en: 'Campaigns and elections', de: 'Kampagnen und Wahlen' }, plugins: ['LimeControlCampaigns', 'LimeControlElectionPolls'] },
];
const categoryOf = (p) => CATEGORIES.find((c) => c.plugins.includes(p.id));
for (const p of PLUGINS) {
  if (CATEGORIES.filter((c) => c.plugins.includes(p.id)).length !== 1) throw new Error(`Wtyczka ${p.id} musi mieć dokładnie jedną kategorię w CATEGORIES (site-src/pages/plugins.mjs)`);
}
/** Języki paneli do wyboru w filtrze: najpierw języki strony, potem pozostałe. */
const UI_LANGS = [...new Set(['pl', 'en', 'de', ...PLUGINS.flatMap((p) => p.ui ?? [])])];

/** Wtyczki z własną stroną linkujemy w tabeli do niej, pozostałe do karty na tej stronie. */
const rowHref = (p, lang) => (p.page ? ROUTES[p.page][lang] : p.id === menuOrdersCard.id ? ROUTES.menuOrders[lang] : `#${p.id}`);
const titleOf = (p, lang) => (typeof p.title === 'string' ? p.title : p.title[lang]);

/**
 * Dane strukturalne budowane z tego samego katalogu co widoczna tabela. SoftwareSourceCode zamiast
 * SoftwareApplication: ten drugi typ wymaga w Google ocen lub recenzji, a takich danych nie mamy.
 */
function jsonLd(lang) {
  const s = S[lang];
  const page = absolute(ROUTES.plugins[lang]);
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${page}#page`,
    url: page,
    name: s.ogTitle,
    description: s.description,
    inLanguage: lang,
    dateModified: PAGE_DATES.plugins,
    isPartOf: { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'LimeControl', url: `${SITE_URL}/` },
    publisher: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'LimeControl', url: `${SITE_URL}/` },
    mainEntity: {
      '@type': 'ItemList',
      name: s.listName,
      numberOfItems: PLUGINS.length,
      itemListElement: PLUGINS.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'SoftwareSourceCode',
          '@id': `${page}#${p.id}`,
          name: titleOf(p, lang),
          alternateName: p.id,
          url: p.page || p.id === menuOrdersCard.id ? absolute(rowHref(p, lang)) : `${page}#${p.id}`,
          description: p.lead[lang],
          version: p.version,
          programmingLanguage: 'PHP',
          runtimePlatform: p.min ? `LimeSurvey Community Edition ${p.min.map((v) => `${v}+`).join(', ')}` : 'PHP 8.1+',
          license: 'https://www.gnu.org/licenses/old-licenses/gpl-2.0.html',
          isAccessibleForFree: true,
          encoding: { '@type': 'MediaObject', contentUrl: p.zip.startsWith('/') ? absolute(p.zip) : p.zip, encodingFormat: 'application/zip' },
          publisher: { '@id': `${SITE_URL}/#organization` },
        },
      })),
    },
  };
}

export function renderPluginsPage(lang) {
  const s = S[lang];
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(s.mailSubject)}`;
  const suiteList = PLUGINS.filter((p) => p.strefa).map((p) => `<li><a href="${strefaAssetUrl(p.strefa.key)}" download>${esc(p.title[lang])} — <code>${esc(strefaSuiteRelease.assets[p.strefa.key].file)}</code></a></li>`)
    .concat([`<li><a href="${strefaGuideUrl(lang)}">${s.suiteFiles.guide}</a></li>`, `<li><a href="${strefaSumsUrl()}">${s.suiteFiles.sums}</a></li>`]).join('');
  const panel = (p) => {
    if (p.id === cati.id) return catiDownloads(lang);
    if (p.id === menuOrdersCard.id) return menuOrdersPanel(lang);
    if (p.id === mcpCard.id) return mcpPanel(lang);
    if (p.id === participantsExportCard.id) return participantsExportPanel(lang);
    if (p.strefa) return strefaPanel(p.strefa.key, lang, p.strefa);
    if (p.release) return downloadPanel(p.release, lang);
    return p.suite ? suitePanel(p.suite, lang) : '';
  };
  const searchText = (p) => [titleOf(p, lang), p.id, p.purpose[lang], p.lead[lang], ...(p.points?.[lang] ?? []), categoryOf(p).label[lang]].join(' ');
  const row = (p) => `<tr data-category="${categoryOf(p).id}" data-account="${p.group === 'strefa' ? 'yes' : 'no'}" data-ui="${(p.ui ?? []).join(' ')}" data-search="${esc(searchText(p))}"><th scope="row"><a href="${rowHref(p, lang)}">${esc(titleOf(p, lang))}</a><code class="pname">${p.id}</code></th><td>${esc(p.purpose[lang])}</td><td>${esc(p.version)}${p.pilot ? ` (${s.listPilot})` : ''}</td><td>${p.min ? `${s.listMin(...p.min)}<span class="plugin-tested">${s.listTested} ${p.testedOn.map(esc).join(', ')}</span>` : s.listOutside}</td><td>${p.ui ? p.ui.map((l) => l.toUpperCase()).join(', ') : s.listNoUi}</td><td>${p.group === 'strefa' ? s.listYes : s.listNo}</td><td><a href="${esc(p.zip)}"${p.zip.startsWith('/') ? ' download' : ''} aria-label="${esc(s.zipLabel(p.id))}">ZIP</a></td></tr>`;
  const card = (p) => {
    if (p.page) return `<a class="card pcard is-open pcard-product" id="${p.id}" href="${ROUTES[p.page][lang]}" aria-labelledby="${p.id}-title">
            <span class="status is-free">${s.kind[p.kind]}</span>
            <h3 class="card-title" id="${p.id}-title">${esc(p.title)}</h3>
            <p>${esc(p.lead[lang])}</p>
            <strong class="pcard-foot">${esc(p.action[lang])} <b aria-hidden="true">→</b></strong>
          </a>`;
    const shot = typeof p.shot === 'function' ? { ...p.shot(lang), alt: p.shotAlt } : p.shot;
    const direct = p.direct ? `<div class="hero-cta"><a class="btn btn-primary" href="${p.zip}" download>${s.directZip}</a>${p.example ? `<a class="btn btn-ghost" href="${p.example.href}" download>${esc(p.example.label[lang])}</a>` : ''}</div>\n            ` : '';
    return `<article class="card pcard is-${p.group}${panel(p) ? ' pcard-with-download' : ''}" id="${p.id}">${panel(p) ? '<div class="pcard-description">' : ''}
            <span class="status${p.group === 'open' ? ' is-free' : ''}">${s.kind[p.kind]}</span>
            <h3>${esc(p.title[lang])}</h3>
            <code class="pname">${p.id}</code>
            <p>${esc(p.lead[lang])}</p>${shot ? `
            <img class="pcard-shot" src="${typeof shot.src === 'string' ? shot.src : shot.src[lang]}" width="${shot.width}" height="${shot.height}" loading="lazy" decoding="async" alt="${esc(shot.alt[lang])}" />` : ''}
            <ul>
              ${p.points[lang].map((x) => `<li>${esc(x)}</li>`).join('\n              ')}
            </ul>
            ${direct}${p.more ? `<p><a href="${p.more.href[lang]}">${esc(p.more.label[lang])}</a></p>\n            ` : ''}<p class="pcard-foot"><span>${s.whereLabel[p.group]}</span> ${esc(p.where[lang])}</p>${panel(p) ? `</div>\n            ${panel(p)}` : ''}
          </article>`;
  };
  const f = s.filter;
  // Pasek działa dzięki assets/plugin-catalog.js; bez JavaScriptu CSS go ukrywa, a tabela pokazuje wszystko.
  const filterBar = `<div class="plugin-filter" id="plugin-filter" role="search" aria-label="${f.search}">
          <div class="plugin-filter-fields">
            <label class="plugin-filter-search"><span>${f.search}</span><input type="search" id="plugin-search" placeholder="${f.placeholder}" autocomplete="off" spellcheck="false" /></label>
            <label><span>${f.account}</span><select id="plugin-account"><option value="">${f.accountAny}</option><option value="no">${f.accountNo}</option><option value="yes">${f.accountYes}</option></select></label>
            <label><span>${f.ui}</span><select id="plugin-ui"><option value="">${f.uiAny}</option>${UI_LANGS.map((l) => `<option value="${l}">${f.uiNames[l]}</option>`).join('')}</select></label>
          </div>
          <div class="chips" role="group" aria-label="${f.category}">
            <button type="button" data-filter="" aria-pressed="true">${f.all}</button>
            ${CATEGORIES.map((c) => `<button type="button" data-filter="${c.id}" aria-pressed="false">${c.label[lang]}</button>`).join('\n            ')}
          </div>
          <div class="plugin-filter-result">
            <p role="status" id="plugin-count" data-count="${f.count}" data-empty="${f.empty}">${f.count.replace('{n}', PLUGINS.length).replace('{total}', PLUGINS.length)}</p>
            <button type="button" class="plugin-filter-reset" id="plugin-reset" hidden>${f.reset}</button>
          </div>
        </div>`;
  const pluginGroup = (group, id, eyebrow, h, p, cls, after = '') => `<section id="${id}"${cls ? ` class="${cls}"` : ''} aria-labelledby="${id}-h">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${eyebrow} <span class="group-tag is-${group}">${s.groupTag[group]}</span></span>
          <h2 id="${id}-h">${h}</h2>
          <p>${p}</p>
        </div>
        <div class="pgrid">
          ${PLUGINS.filter((x) => x.group === group).map(card).join('\n          ')}
        </div>
        ${after}
      </div>
    </section>`;
  const body = `
  <main id="main">
    <section class="hero hero-themes">
      <div class="container">
        <div>
          <span class="eyebrow">${s.eyebrow}</span>
          <h1>${s.h1}</h1>
          <p class="lead">${s.lead}</p>
          <div class="hero-cta">
            <a class="btn btn-primary" href="#${s.ids.list}">${s.ctaDownload}</a>
            <a class="btn btn-ghost" href="#${s.ids.install}">${s.ctaInstall}</a>
          </div>
          <ul class="hero-meta">
            ${s.meta.map((m) => `<li>${m}</li>`).join('\n            ')}
          </ul>
        </div>
      </div>
    </section>

    <section id="${s.ids.list}" class="section-soft" aria-labelledby="${s.ids.list}-h">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${s.listEyebrow}</span>
          <h2 id="${s.ids.list}-h">${s.listH}</h2>
          <p>${s.listP}</p>
        </div>
        ${filterBar}
        <div class="table-scroll" role="region" aria-labelledby="${s.ids.list}-h" tabindex="0">
          <table class="compare plugin-list">
            <thead>
              <tr>${s.listHead.map((h) => `<th scope="col">${h}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${PLUGINS.map(row).join('\n              ')}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    ${pluginGroup('open', s.ids.plugins, s.openEyebrow, s.openH, s.openP, '')}

    ${pluginGroup('strefa', s.ids.strefa, s.strefaEyebrow, s.strefaH, s.strefaP, 'section-soft', `<div class="callout" id="${SUITE_DOWNLOAD_ID}" style="margin-top:32px">
          <p>${s.releaseReady()}</p>
          <ul>${suiteList}</ul>
          <p>${s.sharedNote}</p>
          <div class="hero-cta"><a class="btn btn-ghost" href="${STREFAANKIET_PRICING_URL}" rel="noopener">${s.ctaPricing}</a></div>
        </div>`)}

    <section id="${s.ids.faq}" aria-labelledby="${s.ids.faq}-h">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${s.faqEyebrow}</span>
          <h2 id="${s.ids.faq}-h">${s.faqH}</h2>
        </div>
        <div class="faq">
          ${s.faq.map(([q, a], i) => `<details${i === 0 ? ` id="${s.ids.install}" open` : ''}>
            <summary>${q}</summary>
            <p>${a}</p>
          </details>`).join('\n          ')}
        </div>
      </div>
    </section>

    <section id="${s.ids.modes}" class="section-soft" aria-labelledby="modes-h">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${s.modesEyebrow}</span>
          <h2 id="modes-h">${s.modesH}</h2>
          <p>${s.modesP}</p>
        </div>
        <div class="modes">
          ${s.modes.map(([abbr, h, p, more]) => `<article class="card">
            <div class="abbr">${abbr}</div>
            <h3>${h}</h3>
            <p>${p}</p>
            <p class="more">${more}</p>
          </article>`).join('\n          ')}
        </div>
      </div>
    </section>

    <section id="${s.ids.compare}" aria-labelledby="compare-h">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${s.compareEyebrow}</span>
          <h2 id="compare-h">${s.compareH}</h2>
          <p>${s.compareP}</p>
        </div>
        <div class="table-scroll" role="region" aria-labelledby="compare-h" tabindex="0">
          <table class="compare">
            <thead>
              <tr>${s.compareHead.map((h) => `<th scope="col">${h}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${s.compare.map(([need, free, pro]) => `<tr><th scope="row">${need}</th><td>${free}</td><td>${pro}</td></tr>`).join('\n              ')}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section id="${s.ids.connect}" class="section-soft" aria-labelledby="connect-h">
      <div class="container split">
        <div>
          <span class="eyebrow">${s.connectEyebrow}</span>
          <h2 id="connect-h">${s.connectH}</h2>
          <p class="muted">${s.connectP}</p>
          <a class="btn btn-ghost" href="${ROUTES.docs[lang]}#strefaankiet">${s.connectCta}</a>
        </div>
        <ul class="checklist">
          ${s.connectList.map((li) => `<li><span>${li}</span></li>`).join('\n          ')}
        </ul>
      </div>
    </section>

    <section>
      <div class="container">
        <div class="cta">
          <h2>${s.ctaH}</h2>
          <p>${s.ctaP}</p>
          <div class="cta-actions">
            <a class="btn btn-primary" href="${mailto}">${CONTACT_EMAIL}</a>
            <a class="btn btn-ghost" href="${STREFAANKIET_URL}" rel="noopener">strefaankiet.pl</a>
          </div>
        </div>
      </div>
    </section>
  </main>`;

  const html = layout({
    lang,
    page: 'plugins',
    title: s.title,
    description: s.description,
    ogTitle: s.ogTitle,
    ogDescription: s.ogDescription,
    extraHead: '\n  <link rel="stylesheet" href="/assets/plugin-catalog.css?v=4" />',
    jsonLd: jsonLd(lang),
    body,
    footerNote: s.footerNote,
    scripts: '\n  <script src="/assets/plugin-catalog.js?v=1" defer></script>',
  });
  return { path: outputPath('plugins', lang), html };
}
