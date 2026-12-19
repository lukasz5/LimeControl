// Strona wtyczki LimeControl Menu i zamówienia (LimeControlMenuOrders) oraz jej karta w katalogu wtyczek.
// Pliki do pobrania leżą w site/menu-orders/: ZIP, SHA256SUMS, pl.md, en.md, de.md, przykładowa ankieta i zrzuty.
// Przy nowym wydaniu: podmień ZIP, SHA256SUMS i instrukcje, potem zaktualizuj releases/menu-orders.json.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { ASSET_VERSION, CONTACT_EMAIL, ROUTES, SITE_URL, absolute, esc, homeUrl, layout, outputPath } from '../chrome.mjs';

export const menuOrdersRelease = JSON.parse(readFileSync(new URL('../releases/menu-orders.json', import.meta.url), 'utf8'));

const siteDir = new URL('../../site/', import.meta.url);
const dir = menuOrdersRelease.dir;
const zipUrl = `${dir}/${menuOrdersRelease.file}`;
export const menuOrdersZip = zipUrl;
const guideUrl = (lang) => `${dir}/${lang}.md`;
const exampleUrl = `${dir}/kawiarnia-zamowienia.lss`;
const sumsUrl = `${dir}/SHA256SUMS`;

/** Paczka musi leżeć w site/ i zgadzać się z sumą w JSON oraz w SHA256SUMS — inaczej build się zatrzymuje. */
export function assertMenuOrdersFiles() {
  const file = new URL(`.${zipUrl}`, siteDir);
  if (!existsSync(file)) throw new Error(`Menu plugin package missing: ${menuOrdersRelease.file}`);
  const digest = createHash('sha256').update(readFileSync(file)).digest('hex');
  if (digest !== menuOrdersRelease.sha256) throw new Error(`${menuOrdersRelease.file} does not match its SHA-256`);
  for (const extra of [sumsUrl, exampleUrl, ...['pl', 'en', 'de'].map(guideUrl)]) {
    if (!existsSync(new URL(`.${extra}`, siteDir))) throw new Error(`Menu plugin release file missing: ${extra}`);
  }
  if (!readFileSync(new URL(`.${sumsUrl}`, siteDir), 'utf8').includes(`${digest}  ${menuOrdersRelease.file}`)) {
    throw new Error('Menu plugin SHA256SUMS is out of date');
  }
}

const bytes = () => statSync(new URL(`.${zipUrl}`, siteDir)).size;
const size = () => `${Math.round(bytes() / 1024)} kB`;

/** Karta w katalogu wtyczek (site-src/pages/plugins.mjs). */
export const menuOrdersCard = {
  id: 'LimeControlMenuOrders',
  group: 'open',
  kind: 'plugin',
  title: {
    pl: 'Menu QR i zamówienia do stolika',
    en: 'QR code menu and table ordering',
    de: 'QR-Speisekarte und Bestellung am Tisch',
  },
  lead: {
    pl: 'Dla kawiarni, barów i restauracji. Gość skanuje kod przy stoliku i zamawia z telefonu, a obsługa widzi zamówienie na tablicy.',
    en: 'For cafés, bars and restaurants. Guests scan the code on their table and order from the phone; staff see the order on a board.',
    de: 'Für Cafés, Bars und Restaurants. Gäste scannen den Code am Tisch und bestellen mit dem Smartphone, das Personal sieht die Bestellung in der Übersicht.',
  },
  points: {
    pl: ['Menu ze zdjęciami, alergenami, wariantami i płatnymi dodatkami', 'Gotowe do druku kody QR na stoliki, ceny liczone na serwerze', 'Tablica zamówień ze statusami, e-mail i eksport CSV'],
    en: ['A menu with photos, allergens, sizes and paid extras', 'Printable table QR codes, prices calculated on the server', 'An order board with statuses, e-mail and CSV export'],
    de: ['Speisekarte mit Fotos, Allergenen, Varianten und Extras', 'QR-Codes für Tische zum Ausdrucken, Preise berechnet der Server', 'Bestellübersicht mit Status, E-Mail und CSV-Export'],
  },
  where: {
    pl: 'LimeSurvey CE 6.15+ lub 7.10+; bez płatności online i kasy',
    en: 'LimeSurvey CE 6.15+ or 7.10+; no online payments or POS',
    de: 'LimeSurvey CE ab 6.15 oder ab 7.10; ohne Online-Zahlung und Kasse',
  },
  more: {
    href: ROUTES.menuOrders,
    label: { pl: 'Zobacz menu QR na zrzutach ekranu', en: 'See QR code ordering in screenshots', de: 'QR-Bestellsystem in Screenshots ansehen' },
  },
};

const S = {
  pl: {
    title: 'Menu QR dla restauracji z zamawianiem – darmowe, open source',
    description: 'Darmowa wtyczka open source dla LimeSurvey: gość skanuje kod QR na stoliku i zamawia z telefonu. Na Twoim serwerze, bez prowizji i abonamentu.',
    ogTitle: 'Darmowe menu QR z zamawianiem do stolika',
    name: 'LimeControl Menu i zamówienia',
    eyebrow: 'LimeControl Menu i zamówienia — wtyczka dla LimeSurvey',
    h1: 'Darmowe menu QR z <span class="lime">zamawianiem do stolika</span>',
    lead: 'Gość skanuje kod QR przy stoliku, wybiera dania na telefonie i wysyła zamówienie. Obsługa widzi je na tablicy w przeglądarce. Wtyczka działa na Twoim serwerze z LimeSurvey: bez abonamentu, bez prowizji i bez aplikacji dla gości.',
    download: 'Pobierz wtyczkę',
    seeHow: 'Zobacz, jak działa',
    meta: [`Licencja GPL, <a href="${menuOrdersRelease.repository}">kod na GitHubie</a>`, `LimeSurvey CE ${menuOrdersRelease.requires.join(' i ')}`, 'Polski, angielski, niemiecki', 'Bez płatności online i kasy fiskalnej'],
    ids: { how: 'jak-dziala', guest: 'gosc', staff: 'obsluga', limits: 'ograniczenia', install: 'pobierz', faq: 'pytania' },
    howEyebrow: 'Jak to działa',
    howH: 'Od kodu QR na stoliku do zamówienia',
    howP: 'Menu jest pytaniem w ankiecie LimeSurvey, a zamówienie zwykłą odpowiedzią. Dzięki temu masz pełną historię zamówień, możesz ją wyeksportować, a dane są zapisane na Twoim serwerze.',
    steps: [
      ['Ułóż menu', 'W edytorze dodajesz kategorie, dania, ceny, zdjęcia, alergeny i dodatki. Na start możesz wstawić przykładowe menu kawiarni.'],
      ['Wydrukuj kody QR', 'Podajesz listę stolików, np. <span class="nowrap">1-12</span> i Bar. Wtyczka tworzy kod dla każdego z nich, bez zewnętrznych usług.'],
      ['Gość zamawia', 'Skanuje kod, wybiera pozycje i wysyła koszyk. Numer stolika jest już wpisany. Nie zakłada konta i nic nie instaluje.'],
      ['Obsługa realizuje zamówienie', 'Widzi je na tablicy z numerem stolika i sumą. Zmienia status, a w razie potrzeby drukuje bon.'],
    ],
    guestEyebrow: 'Widok gościa',
    guestH: 'Elektroniczne menu na telefonie gościa',
    guestP: (themes) => `Zrzuty pochodzą z przykładowej kawiarni w motywie <a href="${themes}#hospitality">LimeControl Hospitality</a>. Menu sprawdziliśmy też w domyślnym motywie Fruity TwentyThree. Gość widzi je w języku ankiety.`,
    guestShots: [
      ['menu', 'Menu z kategoriami', 'Ceny, opisy, alergeny i oznaczenia dań wegetariańskich lub wegańskich.', 'Menu QR kawiarni na telefonie: kategorie Kawa, Śniadania, Ciasta i Napoje oraz pozycje z cenami'],
      ['dialog', 'Rozmiar i dodatki', 'Warianty mają własne ceny, a płatne dodatki od razu zmieniają sumę.', 'Okno wyboru na telefonie: duże cappuccino z mlekiem owsianym i dodatkowym espresso'],
      ['cart', 'Koszyk z sumą', 'Gość wybiera „na miejscu” lub „na wynos” i może dopisać uwagi.', 'Koszyk zamówienia na telefonie: espresso i dwa duże cappuccino z dodatkami, suma 49,00 zł i zaznaczona opcja „Na miejscu”'],
    ],
    staffEyebrow: 'Widok obsługi',
    staffH: 'Tablica zamówień w przeglądarce',
    staffP: 'Wystarczy tablet lub laptop za barem. Nowe zamówienia dochodzą same, bez odświeżania strony.',
    staffAlt: 'Tablica zamówień: karty zamówień ze stolikami, pozycjami, sumą i statusem oraz przełączniki dostępności dań',
    staffList: [
      '<strong>Statusy</strong> — nowe, w przygotowaniu, gotowe do wydania, wydane i anulowane. Lista odświeża się co 15&nbsp;sekund.',
      '<strong>Skończył się sernik?</strong> Wyłączasz go jednym przełącznikiem. Gość widzi „Chwilowo niedostępne”, a serwer nie przyjmie takiego zamówienia.',
      '<strong>Ceny liczy serwer</strong> — z menu zapisanego w ankiecie. Gość nie zmieni ceny w telefonie ani w adresie strony.',
      '<strong>E-mail i CSV</strong> — powiadomienia na maksymalnie 5 adresów oraz eksport: wiersz na pozycję albo na zamówienie.',
      '<strong>Uprawnienia LimeSurvey</strong> — kelner może obsługiwać tablicę bez dostępu do edycji menu. Uprawnienie do odpowiedzi pokazuje mu też wszystkie odpowiedzi tej ankiety w LimeSurvey.',
    ],
    toolsShots: [
      ['editor', 'Edytor menu: nazwy, ceny, warianty i dodatki w każdym języku ankiety.', 'Edytor menu: formularz pozycji Cappuccino z ceną, nazwami i opisami w trzech językach, alergenami i oznaczeniami'],
      ['tables', 'Kody QR na stoliki, gotowe do wydruku.', 'Strona z kodami QR dla kolejnych stolików i przyciskiem drukowania'],
    ],
    limitsEyebrow: 'Zanim zaczniesz',
    limitsH: 'Co ta wersja robi, a czego nie',
    fitH: 'Dobrze pasuje, gdy',
    fit: [
      'prowadzisz kawiarnię, bar, food truck, stołówkę lub małą restaurację i przyjmujesz płatność przy barze albo u kelnera',
      'masz serwer z LimeSurvey albo kogoś, kto go uruchomi',
      'chcesz mieć menu w kilku językach i zmieniać ceny bez drukowania nowych kodów',
      'obsługujesz wydarzenie lub bufet i potrzebujesz prostego zbierania zamówień',
    ],
    noFitH: 'Wybierz inne narzędzie, gdy potrzebujesz',
    noFit: [
      'płatności online w telefonie gościa',
      'połączenia z kasą fiskalną, systemem POS lub drukarką kuchenną',
      'dostaw, rezerwacji stolików albo programu lojalnościowego',
      'dźwięku przy nowym zamówieniu albo limitu zamówień od jednej osoby',
      'kilku lokali lub walut w jednym menu (jedna ankieta to jeden lokal i jedna waluta)',
    ],
    pilot: `<strong>Wersja ${menuOrdersRelease.version} to pierwsze wydanie publiczne.</strong> Przeszła testy na czystych instalacjach LimeSurvey ${menuOrdersRelease.qualifiedOn.join(' i ')} z MariaDB i PostgreSQL. Wtyczka nie była jeszcze używana w prawdziwym lokalu. Zanim położysz kody na stolikach, złóż kilka próbnych zamówień na swoich telefonach.`,
    installEyebrow: 'Pobieranie i instalacja',
    installH: 'Zainstaluj wtyczkę w swoim LimeSurvey',
    installP: (hosting) => `Potrzebujesz LimeSurvey Community Edition w wersji ${menuOrdersRelease.requires.join(' albo ')} i konta administratora. Nie masz serwera? Zobacz <a href="${hosting}">darmowy zestaw Docker i wdrożenia</a>.`,
    installSteps: [
      ['Pobierz ZIP', 'Nie rozpakowuj pliku. W środku jest pełny kod źródłowy i treść licencji.'],
      ['Wgraj wtyczkę', '<em>Konfiguracja → Wtyczki → Prześlij i&nbsp;zainstaluj</em>, potem włącz „LimeControlMenuOrders”.'],
      ['Dodaj menu', 'Zaimportuj przykładową ankietę albo utwórz własną i&nbsp;otwórz <em>Narzędzia → Menu: edytor</em>.'],
      ['Aktywuj i wydrukuj kody', 'Włącz ankietę, a&nbsp;potem wydrukuj kody w&nbsp;<em>Menu: stoliki i&nbsp;kody QR</em>.'],
    ],
    panel: {
      h: 'Wersja', tested: 'Sprawdzone na LimeSurvey CE', php: 'testy na PHP', license: 'Licencja GPL-2.0 lub nowsza',
      button: 'Pobierz wtyczkę', guide: 'Instrukcja (PL)', source: 'Kod na GitHubie', example: 'Przykładowa ankieta kawiarni (.lss, PL/EN/DE)', sums: 'Suma kontrolna SHA-256', allSums: 'Plik SHA256SUMS',
      released: (d) => `Wydanie z ${d}`,
    },
    faqEyebrow: 'Pytania i odpowiedzi',
    faqH: 'Najczęstsze pytania o menu QR',
    faq: [
      ['Ile to kosztuje i czy są prowizje od zamówień?', 'Wtyczka jest darmowa na licencji GPL-2.0 lub nowszej, bez limitu zamówień, abonamentu i prowizji. Płacisz tylko za własny serwer, na którym działa LimeSurvey.'],
      ['Czy goście muszą instalować aplikację?', 'Nie. Kod QR otwiera stronę w przeglądarce telefonu. Gość nie zakłada konta i nie musi podawać danych osobowych.'],
      ['Czy po zmianie cen lub dań trzeba drukować nowe kody QR?', 'Nie. Kod otwiera ankietę z numerem stolika, a po zeskanowaniu gość widzi aktualne menu. Nowe kody są potrzebne dopiero, gdy zmienisz adres strony, ankietę albo nazwy stolików. Jeśli przyjmujesz tylko podpisane kody, wydrukuj je ponownie także po odinstalowaniu i ponownej instalacji wtyczki.'],
      ['Jak gość płaci?', 'Tak jak dotąd: przy barze lub u kelnera. Ta wersja nie ma płatności online i nie zastępuje kasy fiskalnej.'],
      ['Czy w menu można oznaczyć alergeny?', 'Tak. Każda pozycja może mieć zaznaczone alergeny z listy 14 z rozporządzenia UE 1169/2011, a także oznaczenia: wegetariańskie, wegańskie, bez glutenu, bez laktozy, z alkoholem i stopień ostrości. Za poprawność danych odpowiada lokal.'],
      ['Czy ktoś może zamówić na cudzy stolik?', 'Możesz przyjmować numer stolika tylko z podpisanych kodów QR. Wtedy nie da się go zmienić w adresie. Jeśli włączysz też wymaganie numeru stolika, zamówienie na miejscu przejdzie tylko po zeskanowaniu kodu. Podpis nie wygasa i nie chroni przed kimś, kto ma zdjęcie kodu, dlatego obsługa powinna potwierdzać nietypowe zamówienia.'],
      ['Jakie dane zapisuje wtyczka?', 'Pozycje, stolik i uwagi wpisane przez gościa. Są w odpowiedzi ankiety i w jednej dodatkowej tabeli z listą dla obsługi. Z tej listy wtyczka usuwa wpisy starsze niż ustawiona liczba dni (domyślnie 90), gdy otworzysz tablicę i gdy przyjdzie kolejne zamówienie. Gdy włączysz szyfrowanie pytania, pozycje i uwagi są zaszyfrowane w obu miejscach. Nic nie trafia do zewnętrznych usług poza powiadomieniami e-mail, jeśli je ustawisz.'],
      ['Czy menu jest dostępne dla osób z niepełnosprawnościami?', 'Widok gościa zaprojektowaliśmy według WCAG 2.2 AA i przechodzi nasze testy automatyczne, w tym obsługę klawiaturą. Ręczne testy z czytnikiem ekranu są jeszcze przed nami.'],
      ['Czy mogę zmieniać wtyczkę i używać jej komercyjnie?', `Tak, licencja GPL na to pozwala. Kod źródłowy jest w paczce ZIP i w <a href="${menuOrdersRelease.repository}">repozytorium na GitHubie</a>. Tam też możesz <a href="${menuOrdersRelease.repository}/issues">zgłosić błąd</a> albo zaproponować zmianę.`],
      ['Co stanie się z zamówieniami po wyłączeniu wtyczki?', 'Odpowiedzi zostają w LimeSurvey. Przed wyłączeniem odłącz menu od pytania w edytorze; wtyczka o tym przypomni i nie pozwoli wyłączyć się wcześniej.'],
    ],
    relatedH: 'Przyda się też',
    related: (r, hosting) => [
      [`${r.themes}#hospitality`, 'Motyw ankiety dla gastronomii', 'LimeControl Hospitality: burgund, krem i eleganckie nagłówki.'],
      [r.plugins, 'Inne wtyczki dla LimeSurvey', 'CATI, opinie klientów sklepu, CRM, logo w ankiecie i eksport odpowiedzi.'],
      [hosting, 'Serwer ankiet', 'Darmowy zestaw Docker albo wdrożenie LimeSurvey przez strefabadan.pl.'],
    ],
    ctaH: 'Masz lokal i chcesz sprawdzić menu QR?',
    ctaP: 'Szukamy kawiarni i restauracji do pierwszych prób. Napisz, jak dziś przyjmujesz zamówienia i czego brakuje w tej wersji.',
    mailSubject: 'Menu QR i zamówienia — wtyczka',
    footerNote: 'LimeControl Menu i zamówienia jest niezależną wtyczką, licencja GPL-2.0-or-later. „QR Code” jest zastrzeżonym znakiem towarowym DENSO WAVE INCORPORATED.',
  },
  en: {
    title: 'Open-source QR code ordering system for cafés & restaurants',
    description: 'Free GPL plugin for LimeSurvey: guests scan the QR code on their table and order in the browser. Runs on your own server. No commission, no subscription.',
    ogTitle: 'A free, open-source QR code ordering system',
    name: 'LimeControl Menu & Orders',
    eyebrow: 'LimeControl Menu &amp; Orders — a plugin for LimeSurvey',
    h1: 'A free, open-source <span class="lime">QR code ordering system</span>',
    lead: 'Guests scan the QR code on their table, choose from the menu on their phone and send the order. Staff see it on a board in the browser. The plugin runs on your own LimeSurvey server: no subscription, no commission and no app for guests to install.',
    download: 'Download the plugin',
    seeHow: 'See how it works',
    meta: [`GPL licence, <a href="${menuOrdersRelease.repository}">code on GitHub</a>`, `LimeSurvey CE ${menuOrdersRelease.requires.join(' and ')}`, 'English, German, Polish', 'No online payments or POS'],
    ids: { how: 'how-it-works', guest: 'guest', staff: 'staff', limits: 'limits', install: 'download', faq: 'questions' },
    howEyebrow: 'How it works',
    howH: 'From the QR code on the table to the order',
    howP: 'The menu is a question in a LimeSurvey survey and an order is an ordinary response. You get the full order history, you can export it, and the data is stored on your own server.',
    steps: [
      ['Build the menu', 'Add categories, dishes, prices, photos, allergens and extras in the editor. You can start from the sample café menu.'],
      ['Print the QR codes', 'Enter your tables, for example <span class="nowrap">1-12</span> and Bar. The plugin creates a code for each one without any external service.'],
      ['The guest orders', 'They scan the code, choose items and send the cart. The table number is already filled in. No account, nothing to install.'],
      ['Staff serve', 'The order appears on the board with its table and total. Change its status and print a ticket if you need one.'],
    ],
    guestEyebrow: 'Guest view',
    guestH: 'QR code table ordering on the guest’s phone',
    guestP: (themes) => `The screenshots show a sample café with the <a href="${themes}#hospitality">LimeControl Hospitality</a> theme. We also tested the menu with the default Fruity TwentyThree theme. Guests see the menu in the language of the survey.`,
    guestShots: [
      ['menu', 'A menu with categories', 'Prices, descriptions, allergens and labels for vegetarian or vegan dishes.', 'A café’s QR code menu on a phone: the categories Coffee, Breakfast, Cakes and Drinks with priced items'],
      ['dialog', 'Sizes and extras', 'Each size has its own price, and paid extras update the total at once.', 'An options dialog on a phone: a large cappuccino with oat milk and an extra shot'],
      ['cart', 'A cart with the total', 'Guests choose eat in or takeaway and can add a note.', 'The order cart on a phone: an espresso and two large cappuccinos with extras, a total of PLN 49.00 and the “Eat in” option selected'],
    ],
    staffEyebrow: 'Staff view',
    staffH: 'An order board in the browser',
    staffP: 'A tablet or laptop behind the bar is enough. New orders arrive by themselves, without reloading the page.',
    staffAlt: 'The order board: order cards with tables, items, totals and statuses, and switches for item availability',
    staffList: [
      '<strong>Statuses</strong> — new, preparing, ready, served and cancelled. The list refreshes every 15&nbsp;seconds.',
      '<strong>Out of cheesecake?</strong> Switch it off with one toggle. Guests see “Currently unavailable” and the server refuses such an order.',
      '<strong>The server sets the prices</strong> — from the menu stored in the survey. A guest cannot change a price on the phone or in the page address.',
      '<strong>E-mail and CSV</strong> — notifications to up to 5 addresses and an export with one row per item or per order.',
      '<strong>LimeSurvey permissions</strong> — a waiter can use the board without access to the menu editor. The permission for responses also shows them all responses of this survey in LimeSurvey.',
    ],
    toolsShots: [
      ['editor', 'The menu editor: names, prices, sizes and extras in every survey language.', 'The menu editor: the Cappuccino item form with a price, names and descriptions in three languages, allergens and labels'],
      ['tables', 'Table QR codes, ready to print.', 'A page with QR codes for consecutive tables and a print button'],
    ],
    limitsEyebrow: 'Before you start',
    limitsH: 'What this version does and does not do',
    fitH: 'A good fit if you',
    fit: [
      'run a café, bar, food truck, canteen or small restaurant and take payment at the bar or at the table',
      'have a LimeSurvey server, or someone who can set one up',
      'want a menu in several languages and price changes without reprinting the codes',
      'run an event or a buffet and need a simple way to collect orders',
    ],
    noFitH: 'Choose another tool if you need',
    noFit: [
      'online payments on the guest’s phone',
      'a connection to a POS, fiscal register or kitchen printer',
      'delivery, table reservations or a loyalty programme',
      'a sound for new orders or a limit on orders per person',
      'several venues or currencies in one menu (one survey is one venue with one currency)',
    ],
    pilot: `<strong>Version ${menuOrdersRelease.version} is the first public release.</strong> It passed tests on clean installations of LimeSurvey ${menuOrdersRelease.qualifiedOn.join(' and ')} with MariaDB and PostgreSQL. The plugin has not yet been used in a real venue. Place a few trial orders from your own phones before you put the codes on the tables.`,
    installEyebrow: 'Download and installation',
    installH: 'Install the plugin on your LimeSurvey',
    installP: (hosting) => `You need LimeSurvey Community Edition ${menuOrdersRelease.requires.join(' or ')} and an administrator account. No server yet? See the <a href="${hosting}">free Docker kit and deployment</a>.`,
    installSteps: [
      ['Download the ZIP', 'Do not unpack it. It contains the full source code and the licence text.'],
      ['Upload the plugin', '<em>Configuration → Plugins → Upload &amp; install</em>, then activate “LimeControlMenuOrders”.'],
      ['Add a menu', 'Import the sample survey or create your own, then open <em>Tools → Menu: editor</em>.'],
      ['Activate and print the codes', 'Activate the survey, then print the codes in <em>Menu: tables and QR codes</em>.'],
    ],
    panel: {
      h: 'Version', tested: 'Tested on LimeSurvey CE', php: 'with PHP', license: 'GPL-2.0-or-later licence',
      button: 'Download the plugin', guide: 'Guide (EN)', source: 'Code on GitHub', example: 'Sample café survey (.lss, EN/DE/PL)', sums: 'SHA-256 checksum', allSums: 'SHA256SUMS file',
      released: (d) => `Released ${d}`,
    },
    faqEyebrow: 'Questions and answers',
    faqH: 'QR code ordering: common questions',
    faq: [
      ['Is it really free, or are there order limits and commissions?', 'The plugin is free under the GPL-2.0-or-later licence, with no order limit, subscription or commission. You only pay for your own server running LimeSurvey.'],
      ['Do guests need to install an app?', 'No. The QR code opens a page in the phone’s browser. Guests do not create an account and do not have to give personal data.'],
      ['Do I have to reprint the QR codes when the menu or prices change?', 'No. The code opens the survey with the table number, and guests see the current menu each time they scan it. You need new codes only if you change the site address, the survey or the table names. If you accept only signed codes, you also need to reprint them after uninstalling and reinstalling the plugin.'],
      ['How do guests pay?', 'The same way as now: at the bar or to the waiter. This version has no online payments and does not replace a cash register or POS.'],
      ['Can the menu show allergens?', 'Yes. Each item can be marked with the 14 allergens listed in EU Regulation 1169/2011, plus labels for vegetarian, vegan, gluten-free, lactose-free and alcohol, and a spiciness level. The venue is responsible for the accuracy of this information.'],
      ['Can someone order for another table?', 'You can accept table numbers only from signed QR codes. Then nobody can change the number in the address. If you also require a table number, eat-in orders work only after scanning a code. A signature does not expire and does not stop someone who has a photo of the code, so staff should confirm unusual orders.'],
      ['What data does the plugin store?', 'The items, the table and the notes typed by the guest. They are in the survey response and in one extra table with the staff list. The plugin removes entries older than a set number of days (90 by default) from that list when you open the board and when the next order arrives. If you encrypt the question, the items and notes are encrypted in both places. Nothing goes to external services except the notification e-mails, if you set them up.'],
      ['Is the menu accessible to people with disabilities?', 'The guest view is designed to WCAG 2.2 AA and passes our automated tests, including keyboard use. Manual screen reader testing is still to come.'],
      ['May I modify the plugin and use it commercially?', `Yes, the GPL allows it. The source code is in the ZIP package and in the <a href="${menuOrdersRelease.repository}">GitHub repository</a>, where you can also <a href="${menuOrdersRelease.repository}/issues">report a bug</a> or propose a change.`],
      ['What happens to the orders if I deactivate the plugin?', 'The responses stay in LimeSurvey. Disconnect the menu from the question in the editor first; the plugin reminds you and refuses to be deactivated before that.'],
    ],
    relatedH: 'Also useful',
    related: (r, hosting) => [
      [`${r.themes}#hospitality`, 'A survey theme for hospitality', 'LimeControl Hospitality: burgundy, cream and elegant headings.'],
      [r.plugins, 'More plugins for LimeSurvey', 'CATI, shop customer feedback, CRM, survey logos and response export.'],
      [hosting, 'A survey server', 'A free Docker kit, or LimeSurvey deployment by strefabadan.pl.'],
    ],
    ctaH: 'Do you run a venue and want to try QR ordering?',
    ctaP: 'We are looking for cafés and restaurants for the first trials. Tell us how you take orders today and what this version is missing.',
    mailSubject: 'QR code menu and orders — plugin',
    footerNote: 'LimeControl Menu &amp; Orders is an independent plugin under the GPL-2.0-or-later licence. “QR Code” is a registered trademark of DENSO WAVE INCORPORATED.',
  },
  de: {
    title: 'Kostenloses QR-Code-Bestellsystem für Café und Restaurant',
    description: 'Open-Source-Plugin für LimeSurvey: digitale Speisekarte mit Bestellung per QR-Code am Tisch. Auf Ihrem eigenen Server, ohne Provision und ohne Abo.',
    ogTitle: 'Kostenloses QR-Code-Bestellsystem, Open Source',
    name: 'LimeControl Speisekarte & Bestellungen',
    eyebrow: 'LimeControl Speisekarte &amp; Bestellungen — ein Plugin für LimeSurvey',
    h1: 'Kostenloses <span class="lime">QR-Code-Bestellsystem</span> für Cafés, Bars und Restaurants',
    lead: 'Gäste scannen den QR-Code am Tisch, wählen auf dem Smartphone aus der Speisekarte und senden die Bestellung ab. Das Personal sieht sie in einer Übersicht im Browser. Das Plugin läuft auf Ihrem eigenen Server mit LimeSurvey: ohne Abo, ohne Provision und ohne App für die Gäste.',
    download: 'Plugin herunterladen',
    seeHow: 'So funktioniert es',
    meta: [`GPL-Lizenz, <a href="${menuOrdersRelease.repository}">Code auf GitHub</a>`, `LimeSurvey CE ${menuOrdersRelease.requires.join(' und ')}`, 'Deutsch, Englisch, Polnisch', 'Ohne Online-Zahlung und Kassensystem'],
    ids: { how: 'so-funktioniert-es', guest: 'gaeste', staff: 'personal', limits: 'grenzen', install: 'download', faq: 'fragen' },
    howEyebrow: 'So funktioniert es',
    howH: 'Vom QR-Code am Tisch zur Bestellung',
    howP: 'Die Speisekarte ist eine Frage in einer LimeSurvey-Umfrage, die Bestellung eine gewöhnliche Antwort. So bleibt der Bestellverlauf vollständig und lässt sich exportieren, und die Daten liegen auf Ihrem eigenen Server.',
    steps: [
      ['Speisekarte anlegen', 'Im Editor fügen Sie Kategorien, Gerichte, Preise, Fotos, Allergene und Extras hinzu. Zum Start gibt es eine Beispiel-Speisekarte für ein Café.'],
      ['QR-Codes drucken', 'Sie geben Ihre Tische ein, zum Beispiel <span class="nowrap">1-12</span> und Bar. Das Plugin erzeugt für jeden Tisch einen Code, ohne externen Dienst.'],
      ['Gäste bestellen', 'Code scannen, auswählen, Warenkorb absenden. Die Tischnummer ist bereits eingetragen. Kein Konto, keine Installation.'],
      ['Personal serviert', 'Die Bestellung erscheint mit Tisch und Summe in der Übersicht. Sie ändern den Status und drucken bei Bedarf einen Bon.'],
    ],
    guestEyebrow: 'Ansicht der Gäste',
    guestH: 'Digitale Speisekarte mit Bestellfunktion auf dem Smartphone',
    guestP: (themes) => `Die Screenshots zeigen ein Beispiel-Café mit dem Design <a href="${themes}#hospitality">LimeControl Hospitality</a>. Die Speisekarte ist auch mit dem Standarddesign Fruity TwentyThree getestet und erscheint in der Sprache der Umfrage.`,
    guestShots: [
      ['menu', 'Speisekarte mit Kategorien', 'Preise, Beschreibungen, Allergene und Kennzeichnungen für vegetarische oder vegane Gerichte.', 'Digitale Speisekarte eines Cafés auf dem Smartphone: Kategorien Kaffee, Frühstück, Kuchen und Getränke mit Preisen'],
      ['dialog', 'Größen und Extras', 'Jede Variante hat ihren eigenen Preis, Extras ändern die Summe sofort.', 'Auswahldialog auf dem Smartphone: großer Cappuccino mit Hafermilch und extra Shot'],
      ['cart', 'Warenkorb mit Summe', 'Gäste wählen „vor Ort“ oder „zum Mitnehmen“ und können Anmerkungen ergänzen.', 'Warenkorb auf dem Smartphone: ein Espresso und zwei große Cappuccino mit Extras, Summe 49,00 PLN und ausgewählte Option „Vor Ort“'],
    ],
    staffEyebrow: 'Ansicht des Personals',
    staffH: 'Bestellübersicht im Browser',
    staffP: 'Ein Tablet oder Laptop hinter der Theke genügt. Neue Bestellungen erscheinen von selbst, ohne die Seite neu zu laden.',
    staffAlt: 'Bestellübersicht: Karten mit Tisch, Positionen, Summe und Status sowie Schalter für die Verfügbarkeit',
    staffList: [
      '<strong>Status</strong> — neu, in Zubereitung, abholbereit, serviert und storniert. Die Liste aktualisiert sich alle 15&nbsp;Sekunden.',
      '<strong>Kein Käsekuchen mehr?</strong> Ein Schalter genügt. Gäste sehen „Derzeit nicht verfügbar“, und der Server nimmt eine solche Bestellung nicht an.',
      '<strong>Der Server berechnet die Preise</strong> — aus der in der Umfrage gespeicherten Speisekarte. Gäste können keinen Preis ändern, weder auf dem Smartphone noch in der Adresse.',
      '<strong>E-Mail und CSV</strong> — Benachrichtigungen an bis zu 5 Adressen und ein Export mit einer Zeile pro Position oder pro Bestellung.',
      '<strong>Berechtigungen von LimeSurvey</strong> — Servicekräfte können die Übersicht ohne Zugriff auf den Editor nutzen. Die Berechtigung für Antworten zeigt ihnen auch alle Antworten dieser Umfrage in LimeSurvey.',
    ],
    toolsShots: [
      ['editor', 'Der Editor: Namen, Preise, Varianten und Extras in jeder Umfragesprache.', 'Speisekarten-Editor: Formular der Position Cappuccino mit Preis, Namen und Beschreibungen in drei Sprachen, Allergenen und Kennzeichnungen'],
      ['tables', 'QR-Codes für die Tische, fertig zum Ausdrucken.', 'Seite mit QR-Codes für mehrere Tische und einer Schaltfläche zum Drucken'],
    ],
    limitsEyebrow: 'Bevor Sie beginnen',
    limitsH: 'Was diese Version kann und was nicht',
    fitH: 'Gut geeignet, wenn Sie',
    fit: [
      'ein Café, eine Bar, einen Foodtruck, eine Kantine oder ein kleines Restaurant führen und an der Theke oder am Tisch kassieren',
      'einen Server mit LimeSurvey haben oder jemanden kennen, der ihn einrichtet',
      'eine mehrsprachige Speisekarte möchten und Preise ändern wollen, ohne Codes neu zu drucken',
      'eine Veranstaltung oder ein Buffet betreuen und Bestellungen einfach sammeln möchten',
    ],
    noFitH: 'Wählen Sie ein anderes Werkzeug für',
    noFit: [
      'Online-Zahlung auf dem Smartphone der Gäste',
      'eine Anbindung an Kassensystem, TSE oder Küchendrucker',
      'Lieferungen, Tischreservierungen oder ein Treueprogramm',
      'ein akustisches Signal bei neuen Bestellungen oder ein Limit pro Person',
      'mehrere Betriebe oder Währungen in einer Speisekarte (eine Umfrage steht für einen Betrieb mit einer Währung)',
    ],
    pilot: `<strong>Version ${menuOrdersRelease.version} ist die erste öffentliche Version.</strong> Sie hat die Tests auf frischen Installationen von LimeSurvey ${menuOrdersRelease.qualifiedOn.join(' und ')} mit MariaDB und PostgreSQL bestanden. In einem echten Betrieb war das Plugin noch nicht im Einsatz. Geben Sie einige Probebestellungen mit eigenen Smartphones auf, bevor Sie die Codes auf die Tische legen.`,
    installEyebrow: 'Download und Installation',
    installH: 'Das Plugin in Ihrem LimeSurvey installieren',
    installP: (hosting) => `Sie brauchen die LimeSurvey Community Edition ${menuOrdersRelease.requires.join(' oder ')} und ein Administratorkonto. Noch kein Server? Sehen Sie sich das <a href="${hosting}">kostenlose Docker-Kit und die Einrichtung</a> an.`,
    installSteps: [
      ['ZIP herunterladen', 'Bitte nicht entpacken. Die Datei enthält den vollständigen Quellcode und den Lizenztext.'],
      ['Plugin hochladen', '<em>Konfiguration → Plugins → Hochladen &amp; installieren</em>, danach „LimeControlMenuOrders“ aktivieren.'],
      ['Speisekarte hinzufügen', 'Beispielumfrage importieren oder eine eigene anlegen und <em>Werkzeuge → Speisekarte: Editor</em> öffnen.'],
      ['Aktivieren und drucken', 'Umfrage aktivieren und die Codes unter <em>Speisekarte: Tische und QR-Codes</em> drucken.'],
    ],
    panel: {
      h: 'Version', tested: 'Getestet mit LimeSurvey CE', php: 'mit PHP', license: 'Lizenz GPL-2.0 oder neuer',
      button: 'Plugin herunterladen', guide: 'Anleitung (DE)', source: 'Code auf GitHub', example: 'Beispielumfrage Café (.lss, DE/EN/PL)', sums: 'SHA-256-Prüfsumme', allSums: 'Datei SHA256SUMS',
      released: (d) => `Veröffentlicht am ${d}`,
    },
    faqEyebrow: 'Fragen und Antworten',
    faqH: 'Häufige Fragen zum QR-Code-Bestellsystem',
    faq: [
      ['Was kostet das Bestellsystem, und fällt eine Provision an?', 'Das Plugin ist kostenlos und steht unter der Lizenz GPL-2.0 oder neuer, ohne Bestelllimit, Abo oder Provision. Sie bezahlen nur Ihren eigenen Server, auf dem LimeSurvey läuft.'],
      ['Müssen Gäste eine App installieren?', 'Nein. Der QR-Code öffnet eine Seite im Browser des Smartphones. Gäste legen kein Konto an und müssen keine personenbezogenen Daten angeben.'],
      ['Müssen die QR-Codes neu gedruckt werden, wenn sich Speisekarte oder Preise ändern?', 'Nein. Der Code öffnet die Umfrage mit der Tischnummer, und nach dem Scannen sehen Gäste die aktuelle Speisekarte. Neue Codes brauchen Sie nur, wenn sich die Adresse der Website, die Umfrage oder die Tischnamen ändern. Wenn Sie nur signierte Codes annehmen, drucken Sie sie auch nach einer Deinstallation und Neuinstallation des Plugins neu.'],
      ['Wie bezahlen die Gäste?', 'Wie bisher: an der Theke oder beim Service. Diese Version bietet keine Online-Zahlung und ersetzt kein Kassensystem.'],
      ['Lassen sich Allergene angeben?', 'Ja. Jede Position lässt sich mit den 14 Allergenen der EU-Verordnung 1169/2011 kennzeichnen, außerdem als vegetarisch, vegan, glutenfrei, laktosefrei oder alkoholhaltig und mit einem Schärfegrad. Für die Richtigkeit der Angaben ist der Betrieb verantwortlich.'],
      ['Kann jemand für einen fremden Tisch bestellen?', 'Sie können Tischnummern nur aus signierten QR-Codes annehmen. Dann lässt sich die Nummer in der Adresse nicht ändern. Verlangen Sie zusätzlich eine Tischnummer, sind Bestellungen vor Ort nur nach dem Scannen eines Codes möglich. Die Signatur läuft nicht ab und hilft nicht gegen jemanden, der ein Foto des Codes hat. Ungewöhnliche Bestellungen sollte das Personal deshalb bestätigen.'],
      ['Welche Daten speichert das Plugin?', 'Positionen, Tisch und die Anmerkungen der Gäste. Sie stehen in der Umfrageantwort und in einer zusätzlichen Tabelle mit der Liste für das Personal. Aus dieser Liste entfernt das Plugin Einträge, die älter als die eingestellte Zahl von Tagen sind (Standard: 90), sobald Sie die Übersicht öffnen und wenn die nächste Bestellung eingeht. Verschlüsseln Sie die Frage, sind Positionen und Anmerkungen an beiden Stellen verschlüsselt. An externe Dienste geht nichts, außer den E-Mail-Benachrichtigungen, wenn Sie diese einrichten.'],
      ['Ist die Speisekarte barrierefrei?', 'Die Gästeansicht ist nach WCAG 2.2 AA gestaltet und besteht unsere automatischen Tests, auch bei Bedienung mit der Tastatur. Manuelle Tests mit Screenreadern stehen noch aus.'],
      ['Darf ich das Plugin ändern und gewerblich nutzen?', `Ja, die GPL erlaubt das. Der Quellcode liegt im ZIP-Paket und im <a href="${menuOrdersRelease.repository}">Repository auf GitHub</a>. Dort können Sie auch <a href="${menuOrdersRelease.repository}/issues">Fehler melden</a> oder Änderungen vorschlagen.`],
      ['Was passiert mit den Bestellungen, wenn ich das Plugin deaktiviere?', 'Die Antworten bleiben in LimeSurvey. Trennen Sie vorher im Editor die Speisekarte von der Frage; das Plugin weist Sie darauf hin und lässt sich nicht früher deaktivieren.'],
    ],
    relatedH: 'Ebenfalls nützlich',
    related: (r, hosting) => [
      [`${r.themes}#hospitality`, 'Ein Umfrage-Design für die Gastronomie', 'LimeControl Hospitality: Burgunderrot, Creme und elegante Überschriften.'],
      [r.plugins, 'Weitere Plugins für LimeSurvey', 'CATI, Shop-Kundenfeedback, CRM, Logos in Umfragen und Antwortexport.'],
      [hosting, 'Ein Umfrageserver', 'Kostenloses Docker-Kit oder Einrichtung von LimeSurvey durch strefabadan.pl.'],
    ],
    ctaH: 'Sie führen einen Betrieb und möchten QR-Bestellungen testen?',
    ctaP: 'Wir suchen Cafés und Restaurants für die ersten Praxistests. Schreiben Sie uns, wie Sie heute Bestellungen aufnehmen und was dieser Version fehlt.',
    mailSubject: 'QR-Speisekarte und Bestellungen — Plugin',
    footerNote: 'LimeControl Speisekarte &amp; Bestellungen ist ein unabhängiges Plugin unter der Lizenz GPL-2.0-or-later. „QR Code“ ist eine eingetragene Marke von DENSO WAVE INCORPORATED.',
  },
};

const DOWNLOAD_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M6 10l6 6 6-6M5 20h14"/></svg>';
const image = (lang, name) => `${dir}/img/${lang}-${name}.webp`;
const PHONE = { width: 780, height: 1688 };
const SCREEN = { width: 1600, height: 1075 };

const dateText = (lang) => new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${menuOrdersRelease.released}T00:00:00Z`));

function downloadPanel(lang) {
  const p = S[lang].panel;
  const r = menuOrdersRelease;
  return `<div class="card mo-download">
            <h3>${p.h} ${esc(r.version)}</h3>
            <p>${p.released(dateText(lang))} · ${p.tested} ${r.qualifiedOn.map(esc).join(', ')} (${p.php} ${esc(r.php)}) · ${p.license}</p>
            <div class="hero-cta">
              <a class="btn btn-primary" href="${zipUrl}" download>${DOWNLOAD_ICON}${p.button} (ZIP, ${size()})</a>
              <a class="btn btn-ghost" href="${guideUrl(lang)}">${p.guide}</a>
              <a class="btn btn-ghost" href="${r.repository}">${p.source}</a>
            </div>
            <p><a href="${exampleUrl}" download>${p.example}</a></p>
            <details><summary>${p.sums}</summary>
              <p><code>${esc(r.file)}</code></p>
              <p><code class="mo-sum">${esc(r.sha256)}</code></p>
              <p><a href="${sumsUrl}">${p.allSums}</a></p>
            </details>
          </div>`;
}

/** Panel pobierania na karcie w katalogu wtyczek. */
export function menuOrdersPanel(lang) {
  const p = S[lang].panel;
  const r = menuOrdersRelease;
  return `<div class="pcard-downloads">
              <p class="pcard-version">${p.h} ${esc(r.version)}</p>
              <p>${p.tested} ${r.qualifiedOn.map(esc).join(', ')} · PHP ${esc(r.php)} · ${p.license}</p>
              <div class="hero-cta"><a class="btn btn-primary" href="${zipUrl}" download>${p.button} (ZIP)</a>
                <a class="btn btn-ghost" href="${guideUrl(lang)}">${p.guide}</a>
                <a class="btn btn-ghost" href="${r.repository}">${p.source}</a></div>
              <ul><li><a href="${exampleUrl}" download>${p.example}</a></li></ul>
              <details><summary>${p.sums}</summary>
                <dl><dt>${esc(r.file)}</dt><dd><code>${esc(r.sha256)}</code></dd></dl>
                <a href="${sumsUrl}">${p.allSums}</a>
              </details>
            </div>`;
}

/** Dane strukturalne. SoftwareSourceCode, bo SoftwareApplication wymaga w Google ocen, a prawdziwych opinii jeszcze nie ma. */
function jsonLd(lang) {
  const s = S[lang];
  const url = absolute(ROUTES.menuOrders[lang]);
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    '@id': `${url}#LimeControlMenuOrders`,
    name: s.name,
    description: s.description,
    url,
    image: ['menu', 'dialog', 'cart', 'orders'].map((name) => absolute(image(lang, name))),
    version: menuOrdersRelease.version,
    datePublished: menuOrdersRelease.released,
    dateModified: menuOrdersRelease.released,
    license: 'https://www.gnu.org/licenses/old-licenses/gpl-2.0.html',
    isAccessibleForFree: true,
    codeRepository: menuOrdersRelease.repository,
    programmingLanguage: ['PHP', 'JavaScript'],
    runtimePlatform: `LimeSurvey Community Edition ${menuOrdersRelease.requires.join(', ')}`,
    inLanguage: ['pl', 'en', 'de'],
    encoding: {
      '@type': 'MediaObject',
      name: menuOrdersRelease.file,
      contentUrl: absolute(zipUrl),
      encodingFormat: 'application/zip',
      contentSize: size(),
    },
    author: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'LimeControl', url: `${SITE_URL}/` },
  };
}

export function renderMenuOrders(lang) {
  const s = S[lang];
  const routes = Object.fromEntries(Object.entries(ROUTES).map(([page, byLang]) => [page, byLang[lang]]));
  const hosting = homeUrl(lang, 'hosting');
  const head = (id, eyebrow, h, p = '') => `<div class="section-head">
          <span class="eyebrow">${eyebrow}</span>
          <h2 id="${id}-h">${h}</h2>${p ? `
          <p>${p}</p>` : ''}
        </div>`;
  const body = `
  <main id="main" class="mo">
    <section class="hero">
      <div class="container">
        <div>
          <span class="eyebrow">${s.eyebrow}</span>
          <h1>${s.h1}</h1>
          <p class="lead">${s.lead}</p>
          <div class="hero-cta">
            <a class="btn btn-primary" href="#${s.ids.install}">${DOWNLOAD_ICON}${s.download}</a>
            <a class="btn btn-ghost" href="#${s.ids.how}">${s.seeHow}</a>
          </div>
          <ul class="hero-meta">
            ${s.meta.map((m) => `<li>${m}</li>`).join('\n            ')}
          </ul>
        </div>
        <div class="mo-hero-shot">
          <img class="mo-phone" src="${image(lang, 'menu')}" width="${PHONE.width}" height="${PHONE.height}" fetchpriority="high" alt="${esc(s.guestShots[0][3])}" />
        </div>
      </div>
    </section>

    <section id="${s.ids.how}" class="section-soft" aria-labelledby="${s.ids.how}-h">
      <div class="container">
        ${head(s.ids.how, s.howEyebrow, s.howH, s.howP)}
        <ol class="steps">
          ${s.steps.map(([h, p]) => `<li>
            <h3>${h}</h3>
            <p>${p}</p>
          </li>`).join('\n          ')}
        </ol>
      </div>
    </section>

    <section id="${s.ids.guest}" aria-labelledby="${s.ids.guest}-h">
      <div class="container">
        ${head(s.ids.guest, s.guestEyebrow, s.guestH, s.guestP(routes.themes))}
        <div class="mo-phones">
          ${s.guestShots.map(([name, h, p, alt]) => `<figure>
            <img class="mo-phone" src="${image(lang, name)}" width="${PHONE.width}" height="${PHONE.height}" loading="lazy" decoding="async" alt="${esc(alt)}" />
            <figcaption><strong>${h}</strong> ${p}</figcaption>
          </figure>`).join('\n          ')}
        </div>
      </div>
    </section>

    <section id="${s.ids.staff}" class="section-soft" aria-labelledby="${s.ids.staff}-h">
      <div class="container">
        ${head(s.ids.staff, s.staffEyebrow, s.staffH, s.staffP)}
        <div class="mo-staff">
          <figure>
            <img class="mo-screen" src="${image(lang, 'orders')}" width="${SCREEN.width}" height="${SCREEN.height}" loading="lazy" decoding="async" alt="${esc(s.staffAlt)}" />
          </figure>
          <ul class="checklist">
            ${s.staffList.map((li) => `<li><span>${li}</span></li>`).join('\n            ')}
          </ul>
        </div>
        <div class="mo-tools">
          ${s.toolsShots.map(([name, caption, alt]) => `<figure>
            <img class="mo-screen" src="${image(lang, name)}" width="${SCREEN.width}" height="${SCREEN.height}" loading="lazy" decoding="async" alt="${esc(alt)}" />
            <figcaption>${caption}</figcaption>
          </figure>`).join('\n          ')}
        </div>
      </div>
    </section>

    <section id="${s.ids.limits}" aria-labelledby="${s.ids.limits}-h">
      <div class="container">
        ${head(s.ids.limits, s.limitsEyebrow, s.limitsH)}
        <div class="grid grid-2 mo-fit">
          <div class="card"><h3>${s.fitH}</h3>
            <ul>${s.fit.map((li) => `<li>${li}</li>`).join('')}</ul>
          </div>
          <div class="card"><h3>${s.noFitH}</h3>
            <ul>${s.noFit.map((li) => `<li>${li}</li>`).join('')}</ul>
          </div>
        </div>
        <div class="callout warn mo-pilot"><p>${s.pilot}</p></div>
      </div>
    </section>

    <section id="${s.ids.install}" class="section-soft" aria-labelledby="${s.ids.install}-h">
      <div class="container">
        ${head(s.ids.install, s.installEyebrow, s.installH, s.installP(hosting))}
        <ol class="steps">
          ${s.installSteps.map(([h, p]) => `<li>
            <h3>${h}</h3>
            <p>${p}</p>
          </li>`).join('\n          ')}
        </ol>
        ${downloadPanel(lang)}
      </div>
    </section>

    <section id="${s.ids.faq}" aria-labelledby="${s.ids.faq}-h">
      <div class="container">
        ${head(s.ids.faq, s.faqEyebrow, s.faqH)}
        <div class="faq mo-faq">
          ${s.faq.map(([q, a]) => `<details>
            <summary>${q}</summary>
            <p>${a}</p>
          </details>`).join('\n          ')}
        </div>
      </div>
    </section>

    <section class="section-soft" aria-labelledby="related-h">
      <div class="container">
        <h2 id="related-h">${s.relatedH}</h2>
        <div class="grid grid-3 mo-related">
          ${s.related(routes, hosting).map(([href, h, p]) => `<a class="card" href="${href}"><h3>${h}</h3><p>${p}</p></a>`).join('\n          ')}
        </div>
        <div class="cta">
          <h2>${s.ctaH}</h2>
          <p>${s.ctaP}</p>
          <div class="cta-actions">
            <a class="btn btn-primary" href="mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(s.mailSubject)}">${CONTACT_EMAIL}</a>
            <a class="btn btn-ghost" href="#${s.ids.install}">${s.download}</a>
          </div>
        </div>
      </div>
    </section>
  </main>`;

  const html = layout({
    lang,
    page: 'menuOrders',
    title: s.title,
    description: s.description,
    ogTitle: s.ogTitle,
    ogImage: `/assets/og/menu-${lang}.png?v=${ASSET_VERSION}`,
    ogImageAlt: s.ogTitle,
    extraHead: '\n  <link rel="stylesheet" href="/assets/menu-orders.css?v=1" />',
    jsonLd: jsonLd(lang),
    body,
    footerNote: s.footerNote,
  });
  return { path: outputPath('menuOrders', lang), html };
}
