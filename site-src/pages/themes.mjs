// Podstrony z motywami ankiet: site/szablony.html (PL), site/en/themes.html (EN) i site/de/designs.html (DE).
// Dane (palety, rozmiary paczek, kontrasty) pochodzą z limesurvey-themes/build.mjs.
import { APP_URL, ASSET_VERSION, PAGE_DATES, ROUTES, SITE_URL, absolute, esc, homeUrl, layout, outputPath } from '../chrome.mjs';
import { imageRatingExample, showcase } from '../showcase.mjs';
import { TEMPLATES_DE, THEMES_DE, localized } from './data.de.mjs';

const themeText = (t, field, lang) => localized(t, field, lang, THEMES_DE, 'Motiv');

const templateTitle = (t, lang) => localized(t, 'title', lang, TEMPLATES_DE, 'Szablon');

const kb = (n) => `${Math.max(1, Math.round(n / 1024))} kB`;
const NUMBER_WORDS = {
  pl: { 6: 'Sześć', 7: 'Siedem', 8: 'Osiem', 9: 'Dziewięć', 10: 'Dziesięć', 11: 'Jedenaście', 12: 'Dwanaście', 13: 'Trzynaście', 14: 'Czternaście', 15: 'Piętnaście', 16: 'Szesnaście', 17: 'Siedemnaście', 18: 'Osiemnaście', 19: 'Dziewiętnaście', 20: 'Dwadzieścia', 21: 'Dwadzieścia jeden', 22: 'Dwadzieścia dwa', 23: 'Dwadzieścia trzy', 24: 'Dwadzieścia cztery', 25: 'Dwadzieścia pięć' },
  en: { 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine', 10: 'Ten', 11: 'Eleven', 12: 'Twelve', 13: 'Thirteen', 14: 'Fourteen', 15: 'Fifteen', 16: 'Sixteen', 17: 'Seventeen', 18: 'Eighteen', 19: 'Nineteen', 20: 'Twenty', 21: 'Twenty-one', 22: 'Twenty-two', 23: 'Twenty-three', 24: 'Twenty-four', 25: 'Twenty-five' },
  de: { 6: 'Sechs', 7: 'Sieben', 8: 'Acht', 9: 'Neun', 10: 'Zehn', 11: 'Elf', 12: 'Zwölf', 13: 'Dreizehn', 14: 'Vierzehn', 15: 'Fünfzehn', 16: 'Sechzehn', 17: 'Siebzehn', 18: 'Achtzehn', 19: 'Neunzehn', 20: 'Zwanzig', 21: 'Einundzwanzig', 22: 'Zweiundzwanzig', 23: 'Dreiundzwanzig', 24: 'Vierundzwanzig', 25: 'Fünfundzwanzig' },
};
export const numberWord = (lang, n) => NUMBER_WORDS[lang][n] || String(n);

/** Polska odmiana po liczebniku: 22 „darmowe motywy”, ale 19 i 25 „darmowych motywów”. */
export const plFew = (n) => n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14);
const plFree = (n) => (plFew(n) ? 'darmowe motywy' : 'darmowych motywów');

/**
 * Krótki opis zastosowania przy nazwie motywu (nagłówek karty i teksty alternatywne podglądów).
 * Trzymamy go tutaj, a nie w themes.json, żeby nie zmieniać zawartości wydanych paczek ZIP.
 */
const USE = {
  medical: { pl: 'motyw do ankiet medycznych', en: 'healthcare survey theme', de: 'Design für das Gesundheitswesen' },
  professional: { pl: 'motyw do ankiet B2B i pracowniczych', en: 'B2B and employee survey theme', de: 'Design für B2B- und Mitarbeiterbefragungen' },
  social: { pl: 'motyw dla NGO i do badań opinii', en: 'theme for NGOs and opinion research', de: 'Design für NGOs und Meinungsforschung' },
  marketing: { pl: 'motyw do badań satysfakcji i NPS', en: 'customer satisfaction and NPS theme', de: 'Design für Kundenzufriedenheit und NPS' },
  eco: { pl: 'motyw do badań środowiskowych i ESG', en: 'environmental and ESG survey theme', de: 'Design für Umwelt- und ESG-Umfragen' },
  minimalist: { pl: 'czarno-biały motyw do ankiet akademickich', en: 'black-and-white theme for academic surveys', de: 'Schwarz-Weiß-Design für die Forschung' },
  cati: { pl: 'motyw do wywiadów telefonicznych', en: 'telephone interview theme', de: 'Design für Telefoninterviews' },
  capi: { pl: 'motyw na tablet i kiosk', en: 'tablet and kiosk interview theme', de: 'Design für Interviews am Tablet und Kiosk' },
  editorial: { pl: 'szeryfowy motyw do długich kwestionariuszy', en: 'serif theme for long questionnaires', de: 'Serifen-Design für lange Fragebögen' },
  civic: { pl: 'motyw dla urzędów i konsultacji społecznych', en: 'public sector and consultation theme', de: 'Design für Behörden und Bürgerbeteiligung' },
  product: { pl: 'motyw do badań UX i opinii o produkcie', en: 'UX and product feedback theme', de: 'Design für UX-Forschung und Produktfeedback' },
  studio: { pl: 'motyw do ankiet po wydarzeniach', en: 'event and workshop theme', de: 'Design für Events und Agenturen' },
  logistics: { pl: 'motyw dla firm kurierskich i transportu', en: 'courier and delivery feedback theme', de: 'Design für Kurierdienste und Transport' },
  finance: { pl: 'motyw dla banków i ubezpieczycieli', en: 'bank and insurance survey theme', de: 'Design für Banken und Versicherungen' },
  hospitality: { pl: 'motyw dla hoteli i restauracji', en: 'hotel and restaurant feedback theme', de: 'Design für Hotels und Restaurants' },
  gaming: { pl: 'ciemny motyw dla graczy i e-sportu', en: 'dark gaming and esports survey theme', de: 'dunkles Design für Gaming und E-Sport' },
  school: { pl: 'motyw dla szkół i przedszkoli', en: 'school and parent survey theme', de: 'Design für Schulen und Kitas' },
  beauty: { pl: 'motyw dla salonów urody i wellness', en: 'beauty salon and wellness survey theme', de: 'Design für Kosmetik und Wellness' },
  jewelry: { pl: 'motyw dla sklepu z biżuterią', en: 'jewellery shop survey theme', de: 'Design für Schmuckgeschäfte' },
  review: { pl: 'motyw do oceny produktu', en: 'product rating survey theme', de: 'Design für Produktbewertungen' },
  variants: { pl: 'motyw do wyboru wariantów produktu', en: 'product variant choice theme', de: 'Design für die Wahl von Produktvarianten' },
  midnight: { pl: 'ciemny motyw dla LimeSurvey', en: 'dark theme for LimeSurvey', de: 'dunkles Design für LimeSurvey' },
};

const S = {
  pl: {
    ratio: (r) => `${r.toFixed(1).replace('.', ',')}:1`,
    title: (n) => `${n} ${plFree(n)} ankiet dla LimeSurvey 6 i 7 do pobrania`,
    description: (n) => `${n} ${plFree(n)}, czyli ${plFew(n) ? 'szablony' : 'szablonów'} wyglądu ankiety, dla LimeSurvey 6 i 7: medyczny, dla urzędów, ciemny, CATI/CAPI. Kontrast WCAG 2.2 AA, pliki ZIP.`,
    ogTitle: (n) => `${n} ${plFree(n)} ankiet dla LimeSurvey 6 i 7`,
    ogDescription: 'Od ankiet medycznych i urzędowych po ciemny motyw i ekrany ankietera CATI/CAPI. Kontrast WCAG 2.2 AA, bez zewnętrznych fontów, licencja GPL.',
    listName: 'Motywy ankiet dla LimeSurvey od LimeControl',
    views: { desktop: 'Komputer', mobile: 'Telefon', errors: 'Błąd' },
    alts: {
      desktop: (l, u) => `${l} — ${u}, widok na komputerze: pytanie jednokrotnego wyboru z zaznaczoną odpowiedzią`,
      mobile: (l, u) => `${l} — ${u}, widok na telefonie o szerokości 390 px`,
      errors: (l, u) => `${l} — ${u}: pytanie obowiązkowe bez odpowiedzi z czerwoną ramką, ikoną i komunikatem`,
    },
    previewOf: (l) => `Podgląd motywu ${l}`,
    useCases: 'Zastosowania',
    palette: 'Paleta kolorów',
    swatch: { primary: 'Akcent', text: 'Tekst', bg: 'Tło' },
    contrast: (rep, r) => `<strong>Kontrast:</strong> tekst ${r(rep.body)} · przycisk ${r(rep.btn)} · minimum ${r(rep.minText)}`,
    downloadAria: (l, v, id, size) => `Pobierz ${l} dla LimeSurvey ${v} (lc_${id}.zip, ${size})`,
    eyebrow: 'Motywy ankiet dla LimeSurvey',
    h1: 'Darmowe motywy dla LimeSurvey: ankiety, które <span class="lime">każdy przeczyta</span>',
    lead: (n, install, templates, total) => `${n} ${plFree(total)} dla LimeSurvey&nbsp;6 i&nbsp;7 — w&nbsp;starszych wersjach ${plFew(total) ? 'nazywane' : 'nazywanych'} szablonami — ${plFew(total) ? 'zmieniają' : 'zmienia'} wygląd ankiety, a&nbsp;nie jej pytania. Duże pola odpowiedzi, wyraźny fokus, czytelne błędy i&nbsp;kontrast zgodny z&nbsp;WCAG&nbsp;2.2&nbsp;AA, na telefonie i&nbsp;komputerze. Pobierz ZIP dla swojej wersji, zaimportuj go w&nbsp;panelu i&nbsp;wybierz motyw w&nbsp;ankiecie. <a href="#${install}">Instrukcja instalacji</a>. Szukasz gotowych pytań? Zobacz <a href="${templates}">szablony ankiet</a>.`,
    allFor: (v, size) => `Wszystkie dla LimeSurvey ${v} (${size})`,
    meta: (v, date, tested) => [`Wersja ${v} z ${date}`, `Sprawdzone na LimeSurvey ${tested}`, 'WCAG 2.2 AA', 'Responsywne od 320 px', 'Tryb ankietera CATI/CAPI', 'Bez zewnętrznych fontów i skryptów', 'Licencja GPL'],
    and: ' i ',
    ids: { gallery: 'motywy', a11y: 'dostepnosc', interviewer: 'tryb-ankietera', install: 'instalacja', faq: 'pytania' },
    galleryEyebrow: 'Galeria',
    quickLabel: 'Szybki wybór:',
    quick: [['midnight', 'ciemny motyw'], ['medical', 'ankiety pacjentów'], ['civic', 'urzędy i samorządy'], ['professional', 'badania pracownicze'], ['hospitality', 'hotele i restauracje'], ['jewelry', 'sklep z biżuterią'], ['review', 'ocena produktu'], ['variants', 'wybór wariantów'], ['cati', 'wywiady telefoniczne CATI'], ['capi', 'tablet w terenie CAPI']],
    matching: 'Pasujące szablony ankiet:',
    galleryH: (n) => `Galeria: ${n} ${plFew(n) ? 'motywy' : 'motywów'} ankiet do pobrania`,
    galleryP: (tested) => `Zrzuty pochodzą z prawdziwej instalacji LimeSurvey. Każdy motyw sprawdziliśmy na LimeSurvey ${tested}. Przełącz podgląd, żeby zobaczyć widok na telefonie i komunikat o&nbsp;błędzie.`,
    a11yEyebrow: 'Dostępność',
    a11yH: 'Dostępność WCAG 2.2 AA w każdym motywie',
    a11yP: [
      'Wszystkie motywy dzielą jeden arkusz bazowy (<code>lc-base.css</code>) i skrypt <code>lc-a11y.js</code>. Różnią się tylko kolorami, typografią, zaokrągleniami i układem — dlatego zachowują się tak samo i są tak samo dostępne.',
      'Kontrast każdej palety jest sprawdzany automatycznie przy budowaniu paczek — motyw, który nie spełnia progów, nie zostanie wydany.',
      'Motyw odpowiada za kontrast, fokus, komunikaty o błędach i wielkość pól. Jasna treść pytań, teksty alternatywne obrazów i własny JavaScript zależą od autora ankiety — motyw nie zastępuje audytu dostępności.',
    ],
    a11yList: [
      '<strong>Kontrast</strong> tekstu min. 4,5:1, obramowań pól i&nbsp;fokusu min. 3:1 (WCAG 1.4.3, 1.4.11).',
      '<strong>Widoczny fokus</strong> — 3&nbsp;px obrys z&nbsp;odstępem przy nawigacji klawiaturą (2.4.7, 2.4.13).',
      '<strong>Cele dotykowe ≥&nbsp;44&nbsp;px</strong>; cały kafelek odpowiedzi jest klikalny (2.5.8).',
      '<strong>Błędy nie tylko kolorem</strong> — obramowanie, ikona i&nbsp;tekst; fokus przenosi się na pierwsze pytanie z&nbsp;błędem, pole dostaje <code>aria-invalid</code> (1.4.1, 3.3.1).',
      '<strong>Natywne pola wyboru</strong> — działają w&nbsp;trybie wysokiego kontrastu Windows i&nbsp;z&nbsp;czytnikami ekranu.',
      '<strong>Reflow</strong> — brak przewijania w&nbsp;poziomie od 320&nbsp;px; szerokie tabele przewijają się w&nbsp;swoim kontenerze (1.4.10).',
      '<strong>Link „Przejdź do pytań”</strong>, opisane pytania obowiązkowe, nazwa przycisku menu (2.4.1, 4.1.2).',
      '<strong>Sześć języków interfejsu motywu</strong> — polski, angielski, niemiecki, francuski, hiszpański i&nbsp;ukraiński; wybierane według języka ankiety.',
      '<strong>Preferencje użytkownika</strong> — <code>prefers-reduced-motion</code>, <code>forced-colors</code>, druk.',
      '<strong>RODO-friendly</strong> — fonty systemowe albo fonty w&nbsp;paczce motywu, ładowane z&nbsp;Twojego serwera; żadnych CDN ani skryptów śledzących.',
    ],
    ivEyebrow: 'CATI i CAPI',
    ivH: 'Tryb ankietera CATI i CAPI w każdym motywie',
    ivP: (templates, plugins) => `Motywy <strong>CATI</strong> i <strong>CAPI</strong> są zaprojektowane dla ankieterów, ale ich mechanizmy działają we wszystkich motywach LimeControl. Gotowe kwestionariusze znajdziesz w <a href="${templates}">szablonach ankiet</a>. Kolejkę rozmów i oddzwonienia przez własną telefonię daje darmowa <a href="${plugins}#LimeControlCati">wtyczka CATI dla LimeSurvey</a> (wydanie pilotażowe). Przydziały ankieterów CAPI, zarządzaną telefonię VoIP i kwoty między trybami zapewnia płatne konto StrefaAnkiet.`,
    ivCards: [
      ['Skrypty i pola ankietera', 'Nadaj pytaniu klasę CSS <code>lc-interviewer</code> (<em>Ustawienia pytania → Widok → Klasy CSS</em>), a motyw wyróżni je przerywaną ramką jako tekst do odczytania lub pole wypełniane przez ankietera.'],
      ['Przyklejona nawigacja', 'W motywach CATI i CAPI przyciski <em>Wstecz</em> i <em>Dalej</em> zostają przy dolnej krawędzi ekranu — także na telefonie, gdzie mieszczą się w jednym rzędzie.'],
      ['Skróty klawiszowe (CATI)', 'Klawisze <kbd>1</kbd>–<kbd>9</kbd> wybierają odpowiedź, w tablicach fokus sam przechodzi do następnego wiersza. <kbd>Ctrl</kbd>+<kbd>Enter</kbd> to „Dalej”, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Enter</kbd> — „Wstecz”. Skróty można wyłączyć w pasku nawigacji.'],
      ['Tablet w terenie (CAPI)', 'Tekst 20&nbsp;px, pola dotykowe 56&nbsp;px i czarno-biała paleta z jednym mocnym akcentem — czytelna także w ostrym słońcu.'],
    ],
    installEyebrow: 'Instalacja',
    installH: 'Instalacja motywu w czterech krokach',
    installP: 'Potrzebujesz konta superadministratora (lub uprawnienia do importu motywów) i&nbsp;LimeSurvey 6.x albo 7.x z&nbsp;wbudowanym motywem <em>Fruity TwentyThree</em>.',
    steps: [
      ['Pobierz ZIP dla swojej wersji', 'Wersję LimeSurvey widać w&nbsp;stopce panelu administracyjnego. Pobierz wariant <strong>7.x</strong> albo <strong>6.x</strong> i&nbsp;<strong>nie zmieniaj nazwy pliku</strong> — LimeSurvey nazywa katalog motywu tak jak plik (np. <code>lc_medical</code>).'],
      ['Prześlij do LimeSurvey', '<em>Konfiguracja → Motywy</em>, zakładka <em>Motywy ankiet</em>, przycisk <strong>Prześlij i&nbsp;zainstaluj</strong>. Wskaż plik ZIP i&nbsp;potwierdź.'],
      ['Wybierz w ankiecie', 'W&nbsp;ankiecie: <em>Ustawienia ankiety → Ogólne → Motyw</em>, wybierz np. „LimeControl Medical” i&nbsp;zapisz. W&nbsp;nowym edytorze LimeSurvey&nbsp;7 motyw jest pod ikoną koła zębatego, w&nbsp;sekcji <em>Ogólne</em>. W&nbsp;aplikacji LimeControl zrobisz to jednym dotknięciem.'],
      ['Dodaj logo', 'Najprościej wtyczką <a href="#branding">LimeControlBranding</a>: logo w&nbsp;nagłówku, logotypy partnerów w&nbsp;stopce i&nbsp;kolor marki. Bez wtyczki: <em>Opcje motywu → Obrazy</em>, ustaw <em>Logo: Tak</em> i&nbsp;wgraj plik PNG lub JPG.'],
    ],
    callout: '<strong>Dlaczego dwa warianty?</strong> LimeSurvey&nbsp;7 dodał do motywu bazowego nowe opcje (kolory, zaokrąglenia, ikony, zawijanie tabel), a&nbsp;formularz <em>Opcje motywu</em> pokazuje tylko opcje opisane w&nbsp;paczce. Wygląd i&nbsp;dostępność są w&nbsp;obu wariantach identyczne — różni się tylko lista opcji w&nbsp;panelu. Wariant 6.x nie jest oznaczony jako zgodny z&nbsp;LimeSurvey&nbsp;7 i&nbsp;odwrotnie.',
    more: [
      ['Instalacja ręczna (FTP / SSH)', `<p>Gdy przesyłanie przez panel jest zablokowane (np. limit <code>upload_max_filesize</code> lub uprawnienia katalogu):</p>
            <pre><code><span class="c"># na serwerze, w katalogu głównym LimeSurvey</span>
mkdir -p upload/themes/survey/lc_medical
unzip lc_medical.zip -d upload/themes/survey/lc_medical</code></pre>
            <p>Plik <code>config.xml</code> musi leżeć bezpośrednio w&nbsp;<code>upload/themes/survey/lc_medical/</code>. Następnie w&nbsp;<em>Konfiguracja → Motywy</em> znajdź motyw na liście dostępnych i&nbsp;kliknij <strong>Instaluj</strong>.</p>`],
      ['Motyw domyślny dla nowych ankiet', `<p><em>Konfiguracja → Globalne ankiet → Ogólne → Motyw</em>. Istniejące ankiety zachowują swój motyw — zmień go w&nbsp;ustawieniach każdej z&nbsp;nich. Pole <em>Domyślny motyw</em> w&nbsp;ustawieniach globalnych dotyczy tylko listy ankiet, stron błędów i&nbsp;ankiet bez dostępnego motywu.</p>
            <h3>Własne kolory i fonty</h3>
            <p>Otwórz <em>Konfiguracja → Motywy → Edytor motywów</em> przy wybranym motywie i&nbsp;edytuj <code>css/lc-theme.css</code> — wszystkie kolory to zmienne <code>--lc-*</code> na początku pliku. Po zmianie sprawdź kontrast (tekst ≥&nbsp;4,5:1, obramowania ≥&nbsp;3:1).</p>`],
      ['Aktualizacja do nowej wersji', `<p>LimeSurvey nie nadpisze istniejącego motywu przy imporcie. Najprościej podmienić pliki przez FTP w&nbsp;katalogu <code>upload/themes/survey/lc_…</code>, a&nbsp;potem w&nbsp;<em>Konfiguracja → Globalne → Ogólne</em> przy „Wyczyść pamięć podręczną zasobów” kliknąć <strong>Wyczyść teraz</strong>.</p>
            <p>Alternatywnie: <em>Odinstaluj</em> motyw, usuń jego katalog z&nbsp;serwera i&nbsp;zaimportuj nowy ZIP (ankiety trzeba potem ponownie przypisać do motywu).</p>`],
    ],
    faqEyebrow: 'Pytania i odpowiedzi',
    faqTitle: 'Motywy ankiet: pytania i rozwiązywanie problemów',
    faq: (names, version, tested) => [
      ['Czym różni się motyw od szablonu ankiety w&nbsp;LimeSurvey?', `Motyw odpowiada za wygląd: kolory, fonty, przyciski i&nbsp;odstępy. W&nbsp;starszych wersjach LimeSurvey nazywał się szablonem i&nbsp;wiele osób nadal tak go szuka. Szablon ankiety to gotowy kwestionariusz z&nbsp;pytaniami i&nbsp;logiką w&nbsp;pliku .lss. Na tej stronie są motywy, a&nbsp;kwestionariusze znajdziesz w&nbsp;<a href="${ROUTES.templates.pl}">szablonach ankiet</a>.`],
      ['Czy jest ciemny motyw dla LimeSurvey?', 'Tak, dwa: <a href="#midnight">Midnight</a> (granatowe tło, błękitny akcent i&nbsp;żółty fokus) oraz <a href="#gaming">Gaming</a> (prawie czarne tło i&nbsp;neonowa limonka). Natywne pola formularza też są w&nbsp;nich ciemne, a&nbsp;kontrast sprawdzamy według tych samych progów WCAG&nbsp;2.2&nbsp;AA co w&nbsp;jasnych motywach. Oba są zawsze ciemne — nie przełączają się według ustawień urządzenia respondenta.'],
      ['Z&nbsp;którymi wersjami LimeSurvey działają motywy?', `Z&nbsp;LimeSurvey 6.x i&nbsp;7.x — każda wersja ma osobny plik ZIP. Wersję ${version} sprawdziliśmy na LimeSurvey ${tested}. Potrzebny jest wbudowany motyw Fruity TwentyThree, po którym dziedziczą nasze motywy. LimeSurvey 5.x i&nbsp;starsze nie są obsługiwane.`],
      ['LimeSurvey zgłasza: „Nie można zaimportować motywu, który już istnieje!”', 'Motyw o&nbsp;tej nazwie jest już na serwerze (także po odinstalowaniu katalog zostaje). Usuń katalog <code>upload/themes/survey/lc_…</code> albo zaktualizuj pliki ręcznie — patrz „Aktualizacja do nowej wersji”.'],
      ['Motyw ma dziwną nazwę, np. <code>lc_medical_1</code>, albo nie działa po imporcie', `Przeglądarka dopisała do pobranego pliku „(1)”. Usuń taki motyw, zmień nazwę pliku z&nbsp;powrotem na <code>lc_medical.zip</code> i&nbsp;zaimportuj ponownie. Nazwa pliku musi być zgodna z&nbsp;nazwą w&nbsp;<code>config.xml</code> (${names}).`],
      ['Zaktualizowałem LimeSurvey z&nbsp;6 do 7 — co z&nbsp;motywem?', 'Podmień pliki motywu na wariant 7.x (przez FTP w&nbsp;<code>upload/themes/survey/lc_…</code>), a&nbsp;potem w&nbsp;<em>Konfiguracja → Motywy</em> użyj <strong>Resetuj</strong> przy motywie, żeby wczytać nową listę opcji, i&nbsp;wyczyść pamięć podręczną zasobów. Ustawienia logo trzeba wtedy wybrać ponownie.'],
      ['Błędy pokazują się w&nbsp;okienku zamiast przy pytaniu', 'Motywy domyślnie wyświetlają komunikaty na stronie. Jeśli w&nbsp;Twojej ankiecie jest inaczej, ustaw w&nbsp;<em>Opcje motywu → Opcje podstawowe</em> pole <em>Pokaż wyskakujące okienka</em> na <strong>Na stronie</strong>.'],
      ['LimeSurvey zgłasza: „Nie można importować motywu &#39;lc_medical&#39;, ponieważ nie zainstalowano &#39;fruity_twentythree&#39;.”', 'Motywy dziedziczą po wbudowanym motywie <em>Fruity TwentyThree</em>, dostępnym w&nbsp;LimeSurvey 6 i&nbsp;7. Zainstaluj go w&nbsp;<em>Konfiguracja → Motywy</em> albo zaktualizuj LimeSurvey. Wersje 5.x i&nbsp;starsze nie są obsługiwane.'],
      ['Po zmianach w&nbsp;CSS ankieta wygląda tak samo', 'LimeSurvey buforuje pliki motywów. W&nbsp;<em>Konfiguracja → Globalne → Ogólne</em>, przy „Wyczyść pamięć podręczną zasobów”, kliknij <strong>Wyczyść teraz</strong> i&nbsp;odśwież stronę ankiety z&nbsp;pominięciem cache przeglądarki.'],
      ['Jak wyłączyć skróty klawiszowe w&nbsp;motywie CATI?', 'Ankieter wyłącza je przyciskiem „Skróty” w&nbsp;pasku nawigacji (wybór jest pamiętany w&nbsp;przeglądarce). Aby wyłączyć je na stałe, usuń linię <code>--lc-hotkeys: 1;</code> z&nbsp;<code>css/lc-theme.css</code>.'],
      ['Czy respondent może ocenić poszczególne elementy na zdjęciu produktu?', 'Tak, z&nbsp;darmową wtyczką <a href="#image-rating">LimeControlImageRating</a>. Zaznaczasz punkty na obrazie, a&nbsp;odpowiedzi zapisuje zwykłe pytanie typu „Tabela”. Wtyczka nie wymaga motywu LimeControl. Bez niej motyw Product Review pokazuje zdjęcie obok skali, ale bez punktów.'],
      ['Czy motywy pobierają fonty z&nbsp;Google Fonts?', 'Nie. Motywy z&nbsp;własną typografią mają pliki fontów w&nbsp;paczce — przeglądarka pobiera je z&nbsp;Twojego serwera LimeSurvey, więc adres IP respondenta nie trafia do podmiotów trzecich. Pozostałe motywy używają fontów systemowych. Fonty są na licencji SIL Open Font License 1.1 (pliki <code>fonts/OFL-*.txt</code> w&nbsp;paczce).'],
      ['Czy mogę używać motywów komercyjnie i&nbsp;je modyfikować?', 'Tak. Motywy są na licencji GPL-2.0-or-later (jak LimeSurvey) — możesz je zmieniać, rebrandować i&nbsp;używać w&nbsp;projektach komercyjnych.'],
      ['Czy motywy działają z&nbsp;LimeControl?', `Tak — motyw jest ustawieniem ankiety po stronie LimeSurvey. W&nbsp;aplikacji <a href="${APP_URL}">LimeControl</a> możesz przypisać zainstalowany motyw do ankiety.`],
    ],
    ctaH: 'Zarządzaj ankietami z telefonu',
    ctaP: 'LimeControl aktywuje ankiety, planuje starty i&nbsp;pokazuje wyniki z&nbsp;wielu instancji LimeSurvey — za darmo, na iOS, Androidzie i&nbsp;w&nbsp;przeglądarce.',
    ctaApp: 'Otwórz aplikację',
    ctaHome: 'Poznaj LimeControl',
    footerNote: (v) => `Motywy w wersji ${v}, licencja GPL-2.0-or-later, oparte na Fruity TwentyThree (LimeSurvey GmbH).`,
  },
  en: {
    ratio: (r) => `${r.toFixed(1)}:1`,
    title: (n) => `Free themes for LimeSurvey to download: ${n} WCAG 2.2 designs`,
    description: (n) => `${n} free survey themes for LimeSurvey 6 and 7: healthcare, HR, public sector, dark, CATI/CAPI. WCAG 2.2 AA contrast, ready-made ZIP files, GPL licence.`,
    ogTitle: (n) => `${n} free survey themes for LimeSurvey 6 and 7`,
    ogDescription: 'From healthcare and public sector to a dark theme and CATI/CAPI interviewer screens. WCAG 2.2 AA contrast, no external fonts, GPL licence.',
    listName: 'Survey themes for LimeSurvey by LimeControl',
    views: { desktop: 'Desktop', mobile: 'Phone', errors: 'Error' },
    alts: {
      desktop: (l, u) => `${l} — ${u}, desktop view: a single-choice question with one answer selected`,
      mobile: (l, u) => `${l} — ${u}, on a phone 390 px wide`,
      errors: (l, u) => `${l} — ${u}: an unanswered mandatory question with a red border, an icon and a message`,
    },
    previewOf: (l) => `${l} theme preview`,
    useCases: 'Use cases',
    palette: 'Colour palette',
    swatch: { primary: 'Accent', text: 'Text', bg: 'Background' },
    contrast: (rep, r) => `<strong>Contrast:</strong> text ${r(rep.body)} · button ${r(rep.btn)} · minimum ${r(rep.minText)}`,
    downloadAria: (l, v, id, size) => `Download ${l} for LimeSurvey ${v} (lc_${id}.zip, ${size})`,
    eyebrow: 'Survey themes for LimeSurvey',
    h1: 'Free themes for LimeSurvey: surveys <span class="lime">everyone can read</span>',
    lead: (n, install, templates) => `${n} free themes for LimeSurvey&nbsp;6 and&nbsp;7 — older versions called them templates — change how your survey looks, not its questions. Large answer fields, a clear focus ring, readable errors and WCAG&nbsp;2.2&nbsp;AA contrast, on phones and desktops. Download the ZIP for your version, import it in the admin panel and select the theme in your survey. <a href="#${install}">Installation guide</a>. Looking for ready-made questions? See the <a href="${templates}">survey templates</a>.`,
    allFor: (v, size) => `All themes for LimeSurvey ${v} (${size})`,
    meta: (v, date, tested) => [`Version ${v}, ${date}`, `Tested on LimeSurvey ${tested}`, 'WCAG 2.2 AA', 'Responsive from 320 px', 'CATI/CAPI interviewer mode', 'No external fonts or scripts', 'GPL licence'],
    and: ' and ',
    ids: { gallery: 'themes', a11y: 'accessibility', interviewer: 'interviewer-mode', install: 'install', faq: 'questions' },
    galleryEyebrow: 'Gallery',
    quickLabel: 'Quick picks:',
    quick: [['midnight', 'dark theme'], ['medical', 'patient surveys'], ['civic', 'public sector'], ['professional', 'employee surveys'], ['hospitality', 'hotels and restaurants'], ['jewelry', 'jewellery shop'], ['review', 'product rating'], ['variants', 'product variants'], ['cati', 'CATI phone interviews'], ['capi', 'CAPI tablet interviews']],
    matching: 'Matching survey templates:',
    galleryH: (n) => `${n} survey themes to choose from`,
    galleryP: (tested) => `The screenshots come from a real LimeSurvey installation. Every theme was tested on LimeSurvey ${tested}. Switch the preview to see the phone view and an error message. The demo survey in the screenshots is in Polish; the themes’ own interface texts are available in English, German, French, Spanish, Ukrainian and Polish.`,
    a11yEyebrow: 'Accessibility',
    a11yH: 'WCAG 2.2 AA accessibility in every theme',
    a11yP: [
      'All themes share one base stylesheet (<code>lc-base.css</code>) and the <code>lc-a11y.js</code> script. They differ only in colours, typography, corner radii and layout — so they behave the same and are equally accessible.',
      'The contrast of every palette is checked automatically when the packages are built — a theme that misses the thresholds is not released.',
      'A theme takes care of contrast, focus, error messages and field size. Clear question wording, alternative text for images and your own JavaScript stay with you — a theme does not replace an accessibility audit.',
    ],
    a11yList: [
      '<strong>Contrast</strong> of at least 4.5:1 for text and 3:1 for field borders and focus (WCAG 1.4.3, 1.4.11).',
      '<strong>Visible focus</strong> — a 3&nbsp;px outline with an offset for keyboard navigation (2.4.7, 2.4.13).',
      '<strong>Touch targets ≥&nbsp;44&nbsp;px</strong>; the whole answer tile is clickable (2.5.8).',
      '<strong>Errors not by colour alone</strong> — border, icon and text; focus moves to the first question with an error and the field gets <code>aria-invalid</code> (1.4.1, 3.3.1).',
      '<strong>Native form controls</strong> — they work in Windows high-contrast mode and with screen readers.',
      '<strong>Reflow</strong> — no horizontal scrolling from 320&nbsp;px; wide tables scroll inside their own container (1.4.10).',
      '<strong>A “Skip to questions” link</strong>, labelled mandatory questions and a named menu button (2.4.1, 4.1.2).',
      '<strong>Six theme interface languages</strong> — English, Polish, German, French, Spanish and Ukrainian; picked from the survey language.',
      '<strong>User preferences</strong> — <code>prefers-reduced-motion</code>, <code>forced-colors</code>, print.',
      '<strong>GDPR-friendly</strong> — system fonts or fonts shipped inside the theme and served from your own server; no CDNs and no tracking scripts.',
    ],
    ivEyebrow: 'CATI and CAPI',
    ivH: 'CATI and CAPI interviewer mode in every theme',
    ivP: (templates, plugins) => `The <strong>CATI</strong> and <strong>CAPI</strong> themes are designed for interviewers, but their mechanisms work in every LimeControl theme. Ready-made questionnaires are in the <a href="${templates}">survey templates</a>. The free <a href="${plugins}#LimeControlCati">CATI plugin for LimeSurvey</a> (pilot release) adds a call queue and callbacks through your own phone service. CAPI interviewer assignments, managed VoIP telephony and quotas across modes come with a paid StrefaAnkiet account.`,
    ivCards: [
      ['Scripts and interviewer fields', 'Give a question the CSS class <code>lc-interviewer</code> (<em>Question settings → Display → CSS class(es)</em>) and the theme marks it with a dashed frame as text to read out or a field completed by the interviewer.'],
      ['Sticky navigation', 'In the CATI and CAPI themes the <em>Back</em> and <em>Next</em> buttons stay at the bottom edge of the screen — also on a phone, where they fit in one row.'],
      ['Keyboard shortcuts (CATI)', 'Keys <kbd>1</kbd>–<kbd>9</kbd> select an answer; in arrays the focus moves to the next row by itself. <kbd>Ctrl</kbd>+<kbd>Enter</kbd> is “Next”, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Enter</kbd> is “Back”. Shortcuts can be switched off in the navigation bar.'],
      ['A tablet in the field (CAPI)', '20&nbsp;px text, 56&nbsp;px touch targets and a black-and-white palette with one strong accent — readable even in bright sunlight.'],
    ],
    installEyebrow: 'Installation',
    installH: 'Install a theme in four steps',
    installP: 'You need a superadministrator account (or the permission to import themes) and LimeSurvey 6.x or 7.x with the built-in <em>Fruity TwentyThree</em> theme.',
    steps: [
      ['Download the ZIP for your version', 'The LimeSurvey version is shown in the footer of the admin panel. Download the <strong>7.x</strong> or <strong>6.x</strong> variant and <strong>do not rename the file</strong> — LimeSurvey names the theme directory after the file (e.g. <code>lc_medical</code>).'],
      ['Upload it to LimeSurvey', '<em>Configuration → Themes</em>, the <em>Survey themes</em> tab, the <strong>Upload &amp; install</strong> button. Choose the ZIP file and confirm.'],
      ['Select it in a survey', 'In the survey: <em>Survey settings → General → Theme</em>, choose e.g. “LimeControl Medical” and save. In the new LimeSurvey&nbsp;7 editor the theme is under the gear icon, in the <em>General</em> section. In the LimeControl app it takes a single tap.'],
      ['Add your logo', 'The easiest way is the <a href="#branding">LimeControlBranding</a> plugin: a header logo, partner logos in the footer and a brand colour. Without the plugin: <em>Theme options → Images</em>, set <em>Logo: Yes</em> and upload a PNG or JPG file.'],
    ],
    callout: '<strong>Why two variants?</strong> LimeSurvey&nbsp;7 added new options to the parent theme (colours, corner radii, icons, table wrapping), and the <em>Theme options</em> form only shows the options described in the package. Look and accessibility are identical in both variants — only the list of options in the panel differs. The 6.x variant is not marked as compatible with LimeSurvey&nbsp;7 and vice versa.',
    more: [
      ['Manual installation (FTP / SSH)', `<p>When uploading through the panel is blocked (e.g. by the <code>upload_max_filesize</code> limit or directory permissions):</p>
            <pre><code><span class="c"># on the server, in the LimeSurvey root directory</span>
mkdir -p upload/themes/survey/lc_medical
unzip lc_medical.zip -d upload/themes/survey/lc_medical</code></pre>
            <p>The <code>config.xml</code> file must sit directly in <code>upload/themes/survey/lc_medical/</code>. Then find the theme in the list of available themes in <em>Configuration → Themes</em> and click <strong>Install</strong>.</p>`],
      ['Default theme for new surveys', `<p><em>Configuration → Global survey → General → Theme</em>. Existing surveys keep their theme — change it in the settings of each survey. The <em>Default theme</em> field in the global settings only covers the survey list, error pages and surveys whose theme is missing.</p>
            <h3>Your own colours and fonts</h3>
            <p>Open <em>Configuration → Themes → Theme editor</em> for the theme and edit <code>css/lc-theme.css</code> — all colours are <code>--lc-*</code> variables at the top of the file. After changing them, check the contrast (text ≥&nbsp;4.5:1, borders ≥&nbsp;3:1).</p>`],
      ['Updating to a new version', `<p>LimeSurvey will not overwrite an existing theme on import. The simplest way is to replace the files over FTP in <code>upload/themes/survey/lc_…</code> and then click <strong>Clear now</strong> next to “Clear assets cache” in <em>Configuration → Global → General</em>.</p>
            <p>Alternatively: <em>Uninstall</em> the theme, delete its directory from the server and import the new ZIP (surveys then have to be assigned to the theme again).</p>`],
    ],
    faqEyebrow: 'Questions and answers',
    faqTitle: 'Survey themes: questions and troubleshooting',
    faq: (names, version, tested) => [
      ['What is the difference between a theme and a survey template in LimeSurvey?', `A theme controls how a survey looks: colours, fonts, buttons and spacing. Older LimeSurvey versions called it a template, and many people still search for it under that name. A survey template is a ready-made questionnaire with questions and logic in an .lss file. This page has the themes; the questionnaires are in the <a href="${ROUTES.templates.en}">survey templates</a>.`],
      ['Is there a dark theme for LimeSurvey?', 'Yes, two: <a href="#midnight">Midnight</a> (a navy background, a sky-blue accent and a yellow focus ring) and <a href="#gaming">Gaming</a> (a near-black background with neon lime). Both have dark native form controls, and their contrast is checked against the same WCAG&nbsp;2.2&nbsp;AA thresholds as the light themes. They are always dark and do not follow the respondent’s device setting.'],
      ['Which LimeSurvey versions do the themes work with?', `LimeSurvey 6.x and 7.x, each with its own ZIP file. Version ${version} was tested on LimeSurvey ${tested}. You need the built-in Fruity TwentyThree theme, which our themes extend. LimeSurvey 5.x and older are not supported.`],
      ['LimeSurvey says “Can not import a theme that already exists!”', 'A theme with this name is already on the server (the directory stays even after uninstalling). Delete the <code>upload/themes/survey/lc_…</code> directory or update the files manually — see “Updating to a new version”.'],
      ['The theme has an odd name such as <code>lc_medical_1</code>, or does not work after import', `Your browser added “(1)” to the downloaded file. Remove that theme, rename the file back to <code>lc_medical.zip</code> and import it again. The file name must match the name in <code>config.xml</code> (${names}).`],
      ['I upgraded LimeSurvey from 6 to 7 — what about the theme?', 'Replace the theme files with the 7.x variant (over FTP in <code>upload/themes/survey/lc_…</code>), then use <strong>Reset</strong> next to the theme in <em>Configuration → Themes</em> to load the new list of options, and clear the assets cache. The logo settings then have to be chosen again.'],
      ['Errors appear in a popup instead of next to the question', 'The themes show messages on the page by default. If your survey behaves differently, set <em>Theme options → Simple options → Show popups</em> to <strong>On page</strong>.'],
      ['LimeSurvey says “You can’t import the theme &#39;lc_medical&#39; because &#39;fruity_twentythree&#39; is not installed.”', 'The themes extend the built-in <em>Fruity TwentyThree</em> theme available in LimeSurvey 6 and 7. Install it in <em>Configuration → Themes</em> or update LimeSurvey. Versions 5.x and older are not supported.'],
      ['The survey looks the same after CSS changes', 'LimeSurvey caches theme files. Click <strong>Clear now</strong> next to “Clear assets cache” in <em>Configuration → Global → General</em> and reload the survey page bypassing the browser cache.'],
      ['How do I switch off keyboard shortcuts in the CATI theme?', 'Interviewers switch them off with the “Shortcuts” button in the navigation bar (the choice is remembered in the browser). To disable them permanently, remove the line <code>--lc-hotkeys: 1;</code> from <code>css/lc-theme.css</code>.'],
      ['Can respondents rate individual parts of a product picture?', 'Yes, with the free <a href="#image-rating">LimeControlImageRating</a> plugin. You mark points on the picture, and an ordinary Array question stores the answers. The plugin does not need a LimeControl theme. Without it, the Product Review theme shows the picture next to the scale, but without points.'],
      ['Do the themes load fonts from Google Fonts?', 'No. Themes with their own typography carry the font files inside the package — the browser loads them from your LimeSurvey server, so respondents\' IP addresses are not sent to third parties. The other themes use system fonts. The fonts are licensed under the SIL Open Font License 1.1 (<code>fonts/OFL-*.txt</code> in the package).'],
      ['May I use the themes commercially and modify them?', 'Yes. The themes are licensed under GPL-2.0-or-later (like LimeSurvey) — you may change them, rebrand them and use them in commercial projects.'],
      ['Do the themes work with LimeControl?', `Yes — a theme is a survey setting on the LimeSurvey side. In the <a href="${APP_URL}">LimeControl</a> app you can assign an installed theme to a survey.`],
    ],
    ctaH: 'Manage your surveys from your phone',
    ctaP: 'LimeControl activates surveys, schedules launches and shows results from many LimeSurvey instances — for free, on iOS, Android and in the browser.',
    ctaApp: 'Open the app',
    ctaHome: 'Discover LimeControl',
    footerNote: (v) => `Themes version ${v}, licensed under GPL-2.0-or-later, based on Fruity TwentyThree (LimeSurvey GmbH).`,
  },
  de: {
    ratio: (r) => `${r.toFixed(1).replace('.', ',')}:1`,
    title: (n) => `Designvorlagen für LimeSurvey: ${n} kostenlose Umfrage-Designs`,
    description: (n) => `${n} kostenlose Designvorlagen (Themes) für LimeSurvey 6 und 7: Gesundheit, Behörden, dunkles Design, CATI/CAPI. Kontraste nach WCAG 2.2 AA, ZIP-Download.`,
    ogTitle: (n) => `${n} kostenlose Designvorlagen für LimeSurvey 6 und 7`,
    ogDescription: 'Für Praxen, Behörden und Events, für CATI/CAPI-Interviews oder ganz in Dunkel. Kontraste nach WCAG 2.2 AA, keine externen Schriften, GPL-Lizenz.',
    listName: 'Designvorlagen für LimeSurvey von LimeControl',
    views: { desktop: 'Desktop', mobile: 'Smartphone', errors: 'Fehler' },
    alts: {
      desktop: (l, u) => `${l} — ${u}, Ansicht am Desktop: Einfachauswahl mit einer gewählten Antwort`,
      mobile: (l, u) => `${l} — ${u}, Ansicht auf dem Smartphone (390 px breit)`,
      errors: (l, u) => `${l} — ${u}: unbeantwortete Pflichtfrage mit rotem Rahmen, Symbol und Meldung`,
    },
    previewOf: (l) => `Vorschau des Designs ${l}`,
    useCases: 'Einsatzbereiche',
    palette: 'Farbpalette',
    swatch: { primary: 'Akzent', text: 'Text', bg: 'Hintergrund' },
    contrast: (rep, r) => `<strong>Kontrast:</strong> Text ${r(rep.body)} · Button ${r(rep.btn)} · Minimum ${r(rep.minText)}`,
    downloadAria: (l, v, id, size) => `${l} für LimeSurvey ${v} herunterladen (lc_${id}.zip, ${size})`,
    eyebrow: 'Designvorlagen für LimeSurvey',
    h1: 'Kostenlose Designvorlagen für LimeSurvey: Umfragen, die <span class="lime">alle lesen können</span>',
    lead: (n, install, templates) => `${n} kostenlose Designvorlagen (Themes) für LimeSurvey&nbsp;6 und&nbsp;7 ändern das Aussehen Ihrer Umfrage, nicht die Fragen. Sie bringen große Antwortfelder, einen deutlichen Fokusrahmen, verständliche Fehlermeldungen und Kontraste nach WCAG&nbsp;2.2&nbsp;AA mit, auf Smartphone und Desktop. Die Texte für Befragte gibt es auch auf Deutsch. Laden Sie das ZIP für Ihre Version herunter, importieren Sie es im Admin-Panel und wählen Sie die Designvorlage in der Umfrage aus. <a href="#${install}">Installationsanleitung</a>. Sie suchen fertige Fragebögen? Hier finden Sie <a href="${templates}">Umfragevorlagen</a>.`,
    allFor: (v, size) => `Alle Designs für LimeSurvey ${v} (${size})`,
    meta: (v, date, tested) => [`Version ${v} vom ${date}`, `Getestet mit LimeSurvey ${tested}`, 'WCAG 2.2 AA', 'Responsiv ab 320 px', 'Interviewer-Modus CATI/CAPI', 'Keine externen Schriften oder Skripte', 'GPL-Lizenz'],
    and: ' und ',
    ids: { gallery: 'designs', a11y: 'barrierefreiheit', interviewer: 'interviewer-mode', install: 'install', faq: 'fragen' },
    galleryEyebrow: 'Galerie',
    quickLabel: 'Schnellauswahl:',
    quick: [['midnight', 'dunkles Design'], ['medical', 'Patientenbefragungen'], ['civic', 'Behörden und Kommunen'], ['professional', 'Mitarbeiterbefragungen'], ['hospitality', 'Hotels und Restaurants'], ['jewelry', 'Schmuckgeschäft'], ['review', 'Produktbewertung'], ['variants', 'Produktvarianten'], ['cati', 'CATI-Telefoninterviews'], ['capi', 'CAPI-Interviews am Tablet']],
    matching: 'Passende Umfragevorlagen:',
    galleryH: (n) => `${n} Designvorlagen zur Auswahl`,
    galleryP: (tested) => `Die Screenshots stammen aus einer echten LimeSurvey-Installation. Jedes Design wurde mit LimeSurvey ${tested} getestet. Schalten Sie die Vorschau um, um die Smartphone-Ansicht und eine Fehlermeldung zu sehen. Die Beispielumfrage in den Screenshots ist auf Polnisch; die Oberflächentexte der Designs gibt es auf Deutsch, Englisch, Französisch, Spanisch, Ukrainisch und Polnisch.`,
    a11yEyebrow: 'Barrierefreiheit',
    a11yH: 'Barrierefreiheit nach WCAG 2.2 AA in jedem Design',
    a11yP: [
      'Alle Designs teilen ein Basis-Stylesheet (<code>lc-base.css</code>) und das Skript <code>lc-a11y.js</code>. Sie unterscheiden sich nur in Farben, Typografie, Eckenradien und Layout — und verhalten sich daher gleich und sind gleich barrierearm.',
      'Der Kontrast jeder Palette wird beim Bauen der Pakete automatisch geprüft — ein Design, das die Schwellen verfehlt, wird nicht veröffentlicht.',
      'Eine Designvorlage sorgt für Kontrast, Fokus, Fehlermeldungen und ausreichend große Felder. Verständliche Fragen, Alternativtexte für Bilder und eigenes JavaScript bleiben Ihre Aufgabe — eine Prüfung der Barrierefreiheit ersetzt sie nicht.',
    ],
    a11yList: [
      '<strong>Kontrast</strong> von mindestens 4,5:1 für Text und 3:1 für Feldrahmen und Fokus (WCAG 1.4.3, 1.4.11).',
      '<strong>Sichtbarer Fokus</strong> — eine 3&#8209;px&#8209;Umrandung mit Abstand für die Tastaturnavigation (2.4.7, 2.4.13).',
      '<strong>Touch-Flächen ≥&nbsp;44&nbsp;px</strong>; die ganze Antwortkachel ist klickbar (2.5.8).',
      '<strong>Fehler nicht nur über Farbe</strong> — Rahmen, Symbol und Text; der Fokus springt zur ersten fehlerhaften Frage und das Feld erhält <code>aria-invalid</code> (1.4.1, 3.3.1).',
      '<strong>Native Formularelemente</strong> — sie funktionieren im Windows-Kontrastmodus und mit Screenreadern.',
      '<strong>Reflow</strong> — kein horizontales Scrollen ab 320&nbsp;px; breite Tabellen scrollen in ihrem eigenen Container (1.4.10).',
      '<strong>Ein Link „Zu den Fragen springen“</strong>, gekennzeichnete Pflichtfragen und ein benannter Menü-Button (2.4.1, 4.1.2).',
      '<strong>Sechs Oberflächensprachen</strong> — Englisch, Polnisch, Deutsch, Französisch, Spanisch und Ukrainisch; gewählt nach der Umfragesprache.',
      '<strong>Nutzerpräferenzen</strong> — <code>prefers-reduced-motion</code>, <code>forced-colors</code>, Druck.',
      '<strong>DSGVO-freundlich</strong> — Systemschriften oder Schriften im Designpaket, ausgeliefert von Ihrem eigenen Server; keine CDNs und keine Tracking-Skripte.',
    ],
    ivEyebrow: 'CATI und CAPI',
    ivH: 'Interviewer-Modus für CATI und CAPI in jedem Design',
    ivP: (templates, plugins) => `Die Designs <strong>CATI</strong> und <strong>CAPI</strong> sind für Interviewer gemacht, ihre Mechanismen funktionieren aber in jedem LimeControl-Design. Fertige Fragebögen finden Sie bei den <a href="${templates}">Umfragevorlagen</a>. Das kostenlose <a href="${plugins}#LimeControlCati">CATI-Plugin für LimeSurvey</a> (Pilotversion) ergänzt eine Anrufwarteschlange und Rückrufe über Ihre eigene Telefonie. CAPI-Zuteilungen, verwaltete VoIP-Telefonie und modusübergreifende Quoten bietet ein kostenpflichtiges StrefaAnkiet-Konto.`,
    ivCards: [
      ['Skripte und Interviewer-Felder', 'Geben Sie einer Frage die CSS-Klasse <code>lc-interviewer</code> (<em>Frageeinstellungen → Anzeige → CSS-Klasse(n)</em>), und das Design markiert sie mit gestricheltem Rahmen als vorzulesenden Text oder vom Interviewer auszufüllendes Feld.'],
      ['Feste Navigation', 'In den Designs CATI und CAPI bleiben die Buttons <em>Zurück</em> und <em>Weiter</em> am unteren Bildschirmrand — auch auf dem Smartphone, wo sie in eine Zeile passen.'],
      ['Tastenkürzel (CATI)', 'Die Tasten <kbd>1</kbd>–<kbd>9</kbd> wählen eine Antwort; in Matrizen springt der Fokus von selbst in die nächste Zeile. <kbd>Strg</kbd>+<kbd>Enter</kbd> ist „Weiter“, <kbd>Strg</kbd>+<kbd>Umschalt</kbd>+<kbd>Enter</kbd> ist „Zurück“. Die Kürzel lassen sich in der Navigationsleiste abschalten.'],
      ['Ein Tablet im Feld (CAPI)', '20&nbsp;px Text, 56&nbsp;px Touch-Flächen und eine Schwarz-Weiß-Palette mit einem kräftigen Akzent — auch bei grellem Sonnenlicht lesbar.'],
    ],
    installEyebrow: 'Installation',
    installH: 'Designvorlage in vier Schritten installieren',
    installP: 'Sie brauchen ein Superadministrator-Konto (oder die Berechtigung, Designvorlagen zu importieren) und LimeSurvey 6.x oder 7.x mit der mitgelieferten Designvorlage <em>Fruity TwentyThree</em>.',
    steps: [
      ['ZIP für Ihre Version herunterladen', 'Die LimeSurvey-Version steht in der Fußzeile des Admin-Panels. Laden Sie die Variante <strong>7.x</strong> oder <strong>6.x</strong> herunter und <strong>benennen Sie die Datei nicht um</strong> — LimeSurvey benennt das Designverzeichnis nach der Datei (z.&nbsp;B. <code>lc_medical</code>).'],
      ['In LimeSurvey hochladen', '<em>Konfiguration → Designvorlagen</em>, Tab <em>Umfragedesignvorlagen</em>, Schaltfläche <strong>Hochladen &amp; installieren</strong>. ZIP-Datei wählen und bestätigen.'],
      ['In einer Umfrage auswählen', 'In der Umfrage: <em>Umfrage-Einstellungen → Generell → Designvorlage</em>, z.&nbsp;B. „LimeControl Medical“ wählen und speichern. Im neuen Editor von LimeSurvey&nbsp;7 finden Sie die Designvorlage hinter dem Zahnrad-Symbol im Abschnitt <em>Generell</em>. In der App LimeControl genügt ein Tippen.'],
      ['Logo hinzufügen', 'Am einfachsten mit dem Plugin <a href="#branding">LimeControlBranding</a>: Logo in der Kopfzeile, Partnerlogos in der Fußzeile und eine Markenfarbe. Ohne Plugin: unter <em>Designvorlage-Optionen → Bilder</em> <em>Logo: Ja</em> setzen und eine PNG- oder JPG-Datei hochladen.'],
    ],
    callout: '<strong>Warum zwei Varianten?</strong> LimeSurvey&nbsp;7 hat dem Eltern-Design neue Optionen hinzugefügt (Farben, Eckenradien, Symbole, Tabellenumbruch), und das Formular <em>Designvorlage-Optionen</em> zeigt nur die im Paket beschriebenen Optionen. Aussehen und Barrierefreiheit sind in beiden Varianten identisch — nur die Optionsliste im Panel unterscheidet sich. Die Variante 6.x ist nicht als kompatibel mit LimeSurvey&nbsp;7 markiert und umgekehrt.',
    more: [
      ['Manuelle Installation (FTP / SSH)', `<p>Wenn das Hochladen über das Panel blockiert ist (z.&nbsp;B. durch das Limit <code>upload_max_filesize</code> oder Verzeichnisrechte):</p>
            <pre><code><span class="c"># auf dem Server, im Stammverzeichnis von LimeSurvey</span>
mkdir -p upload/themes/survey/lc_medical
unzip lc_medical.zip -d upload/themes/survey/lc_medical</code></pre>
            <p>Die Datei <code>config.xml</code> muss direkt in <code>upload/themes/survey/lc_medical/</code> liegen. Suchen Sie das Design dann in der Liste verfügbarer Designs unter <em>Konfiguration → Designvorlagen</em> und klicken Sie auf <strong>Installieren</strong>.</p>`],
      ['Standarddesign für neue Umfragen', `<p><em>Konfiguration → Globale Umfrage → Generell → Designvorlage</em>. Bestehende Umfragen behalten ihr Design — ändern Sie es in den Einstellungen jeder Umfrage. Das Feld <em>Standard Designvorlage</em> in den globalen Einstellungen gilt nur für die Umfrageliste, Fehlerseiten und Umfragen, deren Designvorlage fehlt.</p>
            <h3>Eigene Farben und Schriften</h3>
            <p>Öffnen Sie <em>Konfiguration → Designvorlagen → Designvorlage-Editor</em> für das Design und bearbeiten Sie <code>css/lc-theme.css</code> — alle Farben sind <code>--lc-*</code>-Variablen am Anfang der Datei. Prüfen Sie nach Änderungen den Kontrast (Text ≥&nbsp;4,5:1, Rahmen ≥&nbsp;3:1).</p>`],
      ['Auf eine neue Version aktualisieren', `<p>LimeSurvey überschreibt beim Import kein vorhandenes Design. Am einfachsten ersetzen Sie die Dateien per FTP in <code>upload/themes/survey/lc_…</code> und klicken dann unter <em>Konfiguration → Global → Generell</em> neben „Asset-Cache leeren“ auf <strong>Jetzt leeren</strong>.</p>
            <p>Alternativ: Design <em>deinstallieren</em>, sein Verzeichnis vom Server löschen und das neue ZIP importieren (Umfragen müssen dem Design dann neu zugewiesen werden).</p>`],
    ],
    faqEyebrow: 'Fragen und Antworten',
    faqTitle: 'Designvorlagen: Fragen und Fehlerbehebung',
    faq: (names, version, tested) => [
      ['Was ist der Unterschied zwischen einer Designvorlage und einer Umfragevorlage?', `Eine Designvorlage (Theme) bestimmt das Aussehen: Farben, Schriften, Buttons und Abstände. Eine Umfragevorlage ist ein fertiger Fragebogen mit Fragen und Logik in einer .lss-Datei. Auf dieser Seite finden Sie Designvorlagen, die Fragebögen stehen bei den <a href="${ROUTES.templates.de}">Umfragevorlagen</a>.`],
      ['Gibt es ein dunkles Design für LimeSurvey?', 'Ja, zwei: <a href="#midnight">Midnight</a> (marineblauer Hintergrund, himmelblauer Akzent und gelber Fokusrahmen) und <a href="#gaming">Gaming</a> (fast schwarzer Hintergrund mit Neon-Limette). Beide haben dunkle native Formularelemente, und ihr Kontrast wird nach denselben Schwellen der WCAG&nbsp;2.2&nbsp;AA geprüft wie bei den hellen Designs. Sie sind immer dunkel und richten sich nicht nach der Geräteeinstellung der Befragten.'],
      ['Mit welchen LimeSurvey-Versionen funktionieren die Designvorlagen?', `Mit LimeSurvey 6.x und 7.x; für jede Version gibt es ein eigenes ZIP. Version ${version} wurde mit LimeSurvey ${tested} getestet. Voraussetzung ist die mitgelieferte Designvorlage Fruity TwentyThree, auf der unsere Designs aufbauen. LimeSurvey 5.x und älter werden nicht unterstützt.`],
      ['LimeSurvey meldet: „Ein bereits vorhandene Theme kann nicht importiert werden!“', 'Ein Design mit diesem Namen liegt bereits auf dem Server (das Verzeichnis bleibt auch nach der Deinstallation). Löschen Sie das Verzeichnis <code>upload/themes/survey/lc_…</code> oder aktualisieren Sie die Dateien manuell — siehe „Auf eine neue Version aktualisieren“.'],
      ['Das Design hat einen seltsamen Namen wie <code>lc_medical_1</code> oder funktioniert nach dem Import nicht', `Ihr Browser hat der heruntergeladenen Datei „(1)“ angehängt. Entfernen Sie dieses Design, benennen Sie die Datei zurück in <code>lc_medical.zip</code> um und importieren Sie sie erneut. Der Dateiname muss dem Namen in <code>config.xml</code> entsprechen (${names}).`],
      ['Ich habe LimeSurvey von 6 auf 7 aktualisiert — was ist mit dem Design?', 'Ersetzen Sie die Designdateien durch die Variante 7.x (per FTP in <code>upload/themes/survey/lc_…</code>), nutzen Sie dann <strong>Zurücksetzen</strong> neben dem Design unter <em>Konfiguration → Designvorlagen</em>, um die neue Optionsliste zu laden, und leeren Sie den Asset-Cache. Die Logo-Einstellungen müssen danach neu gewählt werden.'],
      ['Fehler erscheinen in einem Pop-up statt neben der Frage', 'Die Designs zeigen Meldungen standardmäßig auf der Seite. Verhält sich Ihre Umfrage anders, setzen Sie <em>Designvorlage-Optionen → Einfache Optionen → Zeige Popups</em> auf <strong>Auf Seite</strong>.'],
      ['LimeSurvey meldet: „Sie können die Designvorlage &#39;lc_medical&#39; nicht importieren, weil &#39;fruity_twentythree&#39; nicht installiert ist.“', 'Die Designs erweitern das eingebaute Design <em>Fruity TwentyThree</em> aus LimeSurvey 6 und 7. Installieren Sie es unter <em>Konfiguration → Designvorlagen</em> oder aktualisieren Sie LimeSurvey. Versionen 5.x und älter werden nicht unterstützt.'],
      ['Die Umfrage sieht nach CSS-Änderungen gleich aus', 'LimeSurvey cacht Designdateien. Klicken Sie unter <em>Konfiguration → Global → Generell</em> neben „Asset-Cache leeren“ auf <strong>Jetzt leeren</strong> und laden Sie die Umfrageseite ohne Browser-Cache neu.'],
      ['Wie schalte ich die Tastenkürzel im CATI-Design ab?', 'Interviewer schalten sie mit der Schaltfläche „Tastenkürzel“ in der Navigationsleiste ab (die Wahl merkt sich der Browser). Um sie dauerhaft zu deaktivieren, entfernen Sie die Zeile <code>--lc-hotkeys: 1;</code> aus <code>css/lc-theme.css</code>.'],
      ['Können Befragte einzelne Teile eines Produktbilds bewerten?', 'Ja, mit dem kostenlosen Plugin <a href="#image-rating">LimeControlImageRating</a>. Sie markieren Punkte im Bild, die Antworten speichert eine gewöhnliche Matrixfrage. Ein LimeControl-Design ist dafür nicht nötig. Ohne Plugin zeigt das Design Product Review das Bild neben der Skala, aber ohne Punkte.'],
      ['Laden die Designs Schriften von Google Fonts?', 'Nein. Designs mit eigener Typografie enthalten die Schriftdateien im Paket — der Browser lädt sie von Ihrem LimeSurvey-Server, die IP-Adressen der Befragten gehen also nicht an Dritte. Die übrigen Designs nutzen Systemschriften. Die Schriften stehen unter der SIL Open Font License 1.1 (<code>fonts/OFL-*.txt</code> im Paket).'],
      ['Darf ich die Designs kommerziell nutzen und verändern?', 'Ja. Die Designs stehen unter GPL-2.0-or-later (wie LimeSurvey) — Sie dürfen sie ändern, umbranden und in kommerziellen Projekten einsetzen.'],
      ['Funktionieren die Designs mit LimeControl?', `Ja — das Design ist eine Umfrageeinstellung auf der LimeSurvey-Seite. In der App <a href="${APP_URL}">LimeControl</a> können Sie einer Umfrage ein installiertes Design zuweisen.`],
    ],
    ctaH: 'Verwalten Sie Ihre Umfragen vom Smartphone',
    ctaP: 'LimeControl aktiviert Umfragen, plant Starts und zeigt Ergebnisse aus vielen LimeSurvey-Instanzen — kostenlos, für iOS, Android und im Browser.',
    ctaApp: 'App öffnen',
    ctaHome: 'LimeControl entdecken',
    footerNote: (v) => `Designs in Version ${v}, lizenziert unter GPL-2.0-or-later, basierend auf Fruity TwentyThree (LimeSurvey GmbH).`,
  },
};

/** Linia „Pismo” na karcie motywu — nazwy fontów zapisane tymi fontami (site/szablony/fonts/specimens.css). */
const TYPE = {
  pl: { label: 'Pismo', roles: { heading: 'nagłówki', body: 'tekst' }, system: 'fonty systemowe — nic do pobrania' },
  en: { label: 'Type', roles: { heading: 'headings', body: 'text' }, system: 'system fonts — nothing to download' },
  de: { label: 'Schrift', roles: { heading: 'Überschriften', body: 'Text' }, system: 'Systemschriften — nichts zu laden' },
};

/** Sekcja #branding: wtyczka LimeControlBranding (limesurvey-themes/plugin/). */
const BRAND = {
  pl: {
    eyebrow: 'Wtyczka LimeControlBranding',
    h: 'Logo w&nbsp;nagłówku i&nbsp;stopce oraz kolor marki — bez edycji kodu',
    p: 'Darmowa wtyczka dla LimeSurvey&nbsp;6 i&nbsp;7, przygotowana do motywów LimeControl. Logotypy wgrywasz prosto z&nbsp;formularza ustawień — raz dla wszystkich ankiet albo osobno w&nbsp;każdej z&nbsp;nich.',
    list: [
      '<strong>Nagłówek:</strong> logo organizacji i&nbsp;drugie logo (klient, partner), trzy wysokości i&nbsp;układy, biała podkładka na ciemnym nagłówku.',
      '<strong>Stopka:</strong> do 12 logotypów (np. pasek funduszy UE), informacja o&nbsp;administratorze danych i&nbsp;link do polityki prywatności.',
      '<strong>Kolor marki:</strong> zastępuje akcent motywu i&nbsp;sam koryguje kontrast do progów WCAG&nbsp;2.2&nbsp;AA — także w&nbsp;ciemnym motywie Midnight.',
      '<strong>Ankiety wielojęzyczne:</strong> teksty w&nbsp;kilku językach (<code>[pl] Partnerzy [en] Partners</code>), tekst alternatywny dla czytników ekranu.',
      '<strong>Bezpiecznie:</strong> wgrywanie tylko dla uprawnionych użytkowników, kontrola typu pliku, żadnych zapytań do zewnętrznych serwerów.',
    ],
    download: (v, size) => `Pobierz wtyczkę ${v} (${size})`,
    downloadAria: (v, size) => `Pobierz wtyczkę LimeControlBranding ${v} (LimeControlBranding.zip, ${size})`,
    stepsH: 'Instalacja w&nbsp;trzech krokach',
    steps: [
      '<em>Konfiguracja → Wtyczki</em> → <strong>Prześlij i&nbsp;zainstaluj</strong>, wskaż plik <code>LimeControlBranding.zip</code>.',
      '<strong>Aktywuj</strong> wtyczkę i&nbsp;kliknij jej nazwę na liście wtyczek: w&nbsp;zakładce <em>Ustawienia</em> wgraj logotypy i&nbsp;ustaw stopkę dla wszystkich ankiet.',
      'W&nbsp;wybranej ankiecie, <em>Ustawienia ankiety → Proste wtyczki → LimeControlBranding</em>: własne logotypy albo wyłączenie brandingu.',
    ],
    note: 'Logo z&nbsp;wtyczki zastępuje logo z&nbsp;opcji motywu, więc nic się nie dubluje. Instrukcja (PL i&nbsp;EN) jest w&nbsp;pliku <code>README.md</code> w&nbsp;paczce; licencja GPL-2.0-or-later.',
    shots: {
      header: ['Nagłówek ankiety', 'Ankieta w motywie Civic: logo instytutu po lewej i logo partnera po prawej stronie nagłówka'],
      footer: ['Stopka ankiety', 'Stopka ankiety: nagłówek „Partnerzy badania”, trzy logotypy, informacja o administratorze danych i link do polityki prywatności'],
      admin: ['Ustawienia wtyczki', 'Formularz ustawień wtyczki: logotypy stopki z podglądem, tekstem alternatywnym, linkiem i przyciskami zmiany kolejności'],
    },
  },
  en: {
    eyebrow: 'LimeControlBranding plugin',
    h: 'Your logo in the header and footer, plus your brand colour — no code editing',
    p: 'A free plugin for LimeSurvey&nbsp;6 and&nbsp;7, made for the LimeControl themes. Upload logos straight from the settings form — once for all surveys or separately in each one.',
    list: [
      '<strong>Header:</strong> your organisation\'s logo and a second logo (client, partner), three heights and layouts, a white plate on a dark header.',
      '<strong>Footer:</strong> up to 12 logos (e.g. an EU funding strip), data controller details and a link to the privacy policy.',
      '<strong>Brand colour:</strong> replaces the theme accent and corrects its contrast to the WCAG&nbsp;2.2&nbsp;AA thresholds — also in the dark Midnight theme.',
      '<strong>Multilingual surveys:</strong> texts in several languages (<code>[pl] Partnerzy [en] Partners</code>) and alternative text for screen readers.',
      '<strong>Safe:</strong> uploads only for authorised users, file type checks, and no requests to external servers.',
    ],
    download: (v, size) => `Download the plugin ${v} (${size})`,
    downloadAria: (v, size) => `Download the LimeControlBranding plugin ${v} (LimeControlBranding.zip, ${size})`,
    stepsH: 'Install in three steps',
    steps: [
      '<em>Configuration → Plugins</em> → <strong>Upload &amp; install</strong>, choose <code>LimeControlBranding.zip</code>.',
      '<strong>Activate</strong> the plugin and click its name in the plugin list: on the <em>Settings</em> tab, upload logos and set up the footer for all surveys.',
      'In a survey, <em>Survey settings → Simple plugins → LimeControlBranding</em>: its own logos, or branding switched off.',
    ],
    note: 'The plugin\'s logo replaces the logo from the theme options, so nothing appears twice. Instructions (Polish and English) are in <code>README.md</code> inside the package; licensed under GPL-2.0-or-later.',
    shots: {
      header: ['Survey header', 'A survey in the Civic theme (a Polish example): the institute logo on the left and a partner logo on the right of the header'],
      footer: ['Survey footer', 'The survey footer (a Polish example): a partners heading, three logos, data controller details and a privacy policy link'],
      admin: ['Plugin settings', 'The plugin settings form (a Polish example): footer logos with previews, alternative text, links and reorder buttons'],
    },
  },
  de: {
    eyebrow: 'Plugin LimeControlBranding',
    h: 'Logo in Kopf- und Fußzeile, dazu Ihre Markenfarbe — ohne Code',
    p: 'Ein kostenloses Plugin für LimeSurvey&nbsp;6 und&nbsp;7, gemacht für die LimeControl-Designs. Logos laden Sie direkt im Einstellungsformular hoch — einmal für alle Umfragen oder für jede Umfrage einzeln.',
    list: [
      '<strong>Kopfzeile:</strong> Logo Ihrer Organisation und ein zweites Logo (Kunde, Partner), drei Höhen und Anordnungen, ein weißer Hintergrund auf dunkler Kopfzeile.',
      '<strong>Fußzeile:</strong> bis zu 12 Logos (z.&nbsp;B. eine EU-Förderleiste), Angaben zum Verantwortlichen und ein Link zur Datenschutzerklärung.',
      '<strong>Markenfarbe:</strong> ersetzt den Akzent des Designs und korrigiert den Kontrast auf die Schwellen von WCAG&nbsp;2.2&nbsp;AA — auch im dunklen Design Midnight.',
      '<strong>Mehrsprachige Umfragen:</strong> Texte in mehreren Sprachen (<code>[de] Partner [en] Partners</code>) und Alternativtext für Screenreader.',
      '<strong>Sicher:</strong> Hochladen nur für berechtigte Nutzer, Prüfung des Dateityps, keine Anfragen an externe Server.',
    ],
    download: (v, size) => `Plugin ${v} herunterladen (${size})`,
    downloadAria: (v, size) => `Plugin LimeControlBranding ${v} herunterladen (LimeControlBranding.zip, ${size})`,
    stepsH: 'Installation in drei Schritten',
    steps: [
      '<em>Konfiguration → Plugins</em> → <strong>Hochladen &amp; installieren</strong>, Datei <code>LimeControlBranding.zip</code> wählen.',
      'Plugin <strong>aktivieren</strong> und in der Plugin-Liste auf seinen Namen klicken: im Tab <em>Einstellungen</em> Logos hochladen und die Fußzeile für alle Umfragen einrichten.',
      'In einer Umfrage unter <em>Umfrage-Einstellungen → Einfache Plugins → LimeControlBranding</em>: eigene Logos oder Branding aus.',
    ],
    note: 'Das Logo des Plugins ersetzt das Logo aus den Designvorlage-Optionen, es erscheint also nichts doppelt. Die Anleitung (Polnisch und Englisch) liegt als <code>README.md</code> im Paket; die Admin-Oberfläche gibt es auch auf Deutsch. Lizenz GPL-2.0-or-later.',
    shots: {
      header: ['Kopfzeile der Umfrage', 'Eine Umfrage im Design Civic (Beispiel auf Polnisch): das Logo des Instituts links und ein Partnerlogo rechts in der Kopfzeile'],
      footer: ['Fußzeile der Umfrage', 'Die Fußzeile der Umfrage (Beispiel auf Polnisch): eine Überschrift zu den Partnern, drei Logos, Angaben zum Verantwortlichen und ein Link zur Datenschutzerklärung'],
      admin: ['Plugin-Einstellungen', 'Das Einstellungsformular des Plugins (Beispiel auf Polnisch): Logos der Fußzeile mit Vorschau, Alternativtext, Link und Schaltflächen zum Umsortieren'],
    },
  },
};

/** Sekcja #image-rating: wtyczka LimeControlImageRating (limesurvey-themes/plugin/). */
const RATING = {
  pl: {
    eyebrow: 'Wtyczka LimeControlImageRating',
    h: 'Ocena elementów produktu wprost na zdjęciu',
    p: 'Respondent wybiera numer na obrazie, np. tarczę, pasek albo sprzączkę zegarka, i&nbsp;ocenia ten element w&nbsp;panelu obok. Darmowa wtyczka działa w&nbsp;LimeSurvey&nbsp;6 i&nbsp;7 i&nbsp;nie wymaga motywu LimeControl. Motyw <a href="#review">Product Review</a> nadaje jej własne kolory.',
    list: [
      '<strong>Zwykłe pytanie „Tabela”:</strong> odpowiedzi zapisuje samo LimeSurvey, więc eksportujesz je jak z&nbsp;każdej tabeli.',
      '<strong>Edytor wizualny:</strong> wgrywasz JPG lub PNG (do 5&nbsp;MB) i&nbsp;ustawiasz punkty kliknięciem, przeciąganiem albo z&nbsp;klawiatury. Podgląd pokazuje widok na komputerze i&nbsp;telefonie.',
      '<strong>Mysz, dotyk i&nbsp;klawiatura:</strong> obok obrazu jest pełna lista elementów, a&nbsp;respondent może też przełączyć pytanie na tabelę.',
      '<strong>Bez JavaScriptu lub obrazu</strong> pytanie wyświetla się jako zwykła tabela.',
      '<strong>Prywatność:</strong> żadnych dodatkowych danych, plików cookie ani zapytań do zewnętrznych serwerów. Wgrany obraz jest publicznie dostępny pod swoim adresem, jak inne obrazy ankiety.',
    ],
    download: (v, size) => `Pobierz wtyczkę ${v} (${size})`,
    example: 'Przykładowa ankieta (.lss)',
    stepsH: 'Jak zacząć',
    steps: [
      '<em>Konfiguracja → Wtyczki → Prześlij i&nbsp;zainstaluj</em>: wskaż <code>LimeControlImageRating.zip</code> i&nbsp;aktywuj wtyczkę.',
      'Dodaj pytanie typu „Tabela”. W&nbsp;podpytaniach wpisz elementy do oceny, a&nbsp;w&nbsp;opcjach odpowiedzi skalę.',
      'W&nbsp;ankiecie otwórz <em>Narzędzia → Ocena elementów na zdjęciu</em>, wgraj obraz i&nbsp;rozmieść punkty. W&nbsp;nowym edytorze LimeSurvey&nbsp;7 menu <em>Narzędzia</em> jest na stronach ustawień ankiety (koło zębate → <em>Ogólne</em>).',
    ],
    note: 'Obsługiwane tabele: z&nbsp;własnymi etykietami, 5- i&nbsp;10-punktowa, tak/nie/nie wiem oraz wzrost/bez zmian/spadek. Wtyczka nie działa z&nbsp;listami rozwijanymi ani z&nbsp;tabelami dwuskalowymi, tekstowymi, liczbowymi i&nbsp;według kolumn. Plik .lss nie zawiera Twojego obrazu, więc po imporcie wgraj go ponownie; punkty zostaną. Wersję 1.0.0 sprawdziliśmy na LimeSurvey 6.15.12, 7.10.0 i&nbsp;7.16.0. Licencja GPL-2.0-or-later. Zegarek na zrzutach to ilustracja, nie zdjęcie prawdziwego produktu.',
    shots: {
      'image-rating': ['Pytanie w motywie Product Review', 'Pytanie „Jak podobają Ci się poszczególne elementy zegarka?”: ilustracja zegarka z pięcioma numerowanymi punktami, trzy z oceną, obok skala dla skórzanego paska, niżej lista wszystkich elementów'],
      'image-rating-phone': ['Na telefonie', 'To samo pytanie na telefonie: skala wybranego elementu znajduje się pod obrazem'],
      'image-rating-editor': ['Edytor punktów w panelu', 'Edytor wtyczki: obraz zegarka z punktami, a obok lista elementów z polami X i Y'],
    },
  },
  en: {
    eyebrow: 'LimeControlImageRating plugin',
    h: 'Let respondents rate product details on the picture',
    p: 'The respondent chooses a number on the picture, such as the dial, strap or buckle of a watch, and rates that element in the panel beside it. The free plugin runs on LimeSurvey&nbsp;6 and&nbsp;7 and does not need a LimeControl theme. The <a href="#review">Product Review</a> theme gives it matching colours.',
    list: [
      '<strong>An ordinary Array question:</strong> LimeSurvey itself stores the answers, so you export them like any other array.',
      '<strong>Visual editor:</strong> upload a JPG or PNG (up to 5&nbsp;MB) and place points by clicking, dragging or with the keyboard. The preview shows desktop and phone views.',
      '<strong>Mouse, touch and keyboard:</strong> a full list of elements accompanies the picture, and respondents can switch the question to a table.',
      '<strong>Without JavaScript or the picture</strong>, the question appears as a normal table.',
      '<strong>Privacy:</strong> no additional data, no cookies and no requests to external servers. An uploaded picture is publicly available at its address, like other survey pictures.',
    ],
    download: (v, size) => `Download the plugin ${v} (${size})`,
    example: 'Example survey (.lss)',
    stepsH: 'Getting started',
    steps: [
      '<em>Configuration → Plugins → Upload &amp; install</em>: choose <code>LimeControlImageRating.zip</code> and activate the plugin.',
      'Add an “Array” question. Enter the elements to rate as subquestions and the scale as answer options.',
      'In the survey, open <em>Tools → Image rating</em>, upload the picture and place the points. In the new LimeSurvey&nbsp;7 editor, the <em>Tools</em> menu is on the survey settings pages (gear icon → <em>General</em>).',
    ],
    note: 'Supported arrays: your own labels, 5 point, 10 point, Yes/No/Uncertain and Increase/Same/Decrease. The plugin does not work with dropdowns or with dual-scale, text, number and by-column arrays. An .lss file does not contain your picture, so upload it again after an import; the points are kept. Version 1.0.0 was tested on LimeSurvey 6.15.12, 7.10.0 and 7.16.0. Licensed under GPL-2.0-or-later. The watch in the screenshots is an illustration, not a photograph of a real product.',
    shots: {
      'image-rating': ['A question in the Product Review theme', 'The question “How do you like the individual elements of the watch?”: an illustration of a watch with five numbered points, three of them rated, a scale for the leather strap beside it and a list of all elements below'],
      'image-rating-phone': ['On a phone', 'The same question on a phone: the scale for the chosen element is below the picture'],
      'image-rating-editor': ['The point editor in the admin panel', 'The plugin editor: the watch picture with points and a list of elements with X and Y fields'],
    },
  },
  de: {
    eyebrow: 'Plugin LimeControlImageRating',
    h: 'Einzelne Produktdetails direkt im Bild bewerten',
    p: 'Befragte wählen eine Nummer im Bild, etwa Zifferblatt, Armband oder Schließe einer Uhr, und bewerten dieses Element im Feld daneben. Das kostenlose Plugin läuft mit LimeSurvey&nbsp;6 und&nbsp;7 und braucht kein LimeControl-Design. Das Design <a href="#review">Product Review</a> gibt ihm passende Farben.',
    list: [
      '<strong>Eine gewöhnliche Matrixfrage:</strong> LimeSurvey speichert die Antworten selbst, Sie exportieren sie also wie bei jeder anderen Matrix.',
      '<strong>Visueller Editor:</strong> JPG oder PNG (bis 5&nbsp;MB) hochladen und Punkte per Klick, Ziehen oder Tastatur setzen. Die Vorschau zeigt Desktop und Smartphone.',
      '<strong>Maus, Touch und Tastatur:</strong> Neben dem Bild gibt es eine vollständige Liste der Elemente, und Befragte können die Frage auf eine Tabelle umschalten.',
      '<strong>Ohne JavaScript oder Bild</strong> erscheint die Frage als normale Matrix.',
      '<strong>Datenschutz:</strong> keine zusätzlichen Daten, keine Cookies und keine Anfragen an externe Server. Ein hochgeladenes Bild ist wie andere Umfragebilder unter seiner Adresse öffentlich abrufbar.',
    ],
    download: (v, size) => `Plugin ${v} herunterladen (${size})`,
    example: 'Beispielumfrage (.lss)',
    stepsH: 'So fangen Sie an',
    steps: [
      '<em>Konfiguration → Plugins → Hochladen &amp; installieren</em>: <code>LimeControlImageRating.zip</code> wählen und das Plugin aktivieren.',
      'Eine Frage vom Typ „Matrix“ anlegen: die zu bewertenden Elemente als Teilfragen, die Skala als Antwortoptionen.',
      'In der Umfrage <em>Werkzeuge → Bildbewertung</em> öffnen, das Bild hochladen und die Punkte setzen. Im neuen Editor von LimeSurvey&nbsp;7 finden Sie das Menü <em>Werkzeuge</em> auf den Seiten der Umfrage-Einstellungen (Zahnrad → <em>Generell</em>).',
    ],
    note: 'Unterstützte Matrizen: eigene Beschriftungen, 5 Punkte, 10 Punkte, Ja/Nein/Unsicher sowie Zunahme/Gleich/Abnahme. Nicht unterstützt werden Dropdowns sowie Matrizen mit zwei Skalen, Text- oder Zahleneingabe oder Anordnung nach Spalten. Eine .lss-Datei enthält Ihr Bild nicht; laden Sie es nach dem Import erneut hoch, die Punkte bleiben erhalten. Version 1.0.0 wurde mit LimeSurvey 6.15.12, 7.10.0 und 7.16.0 getestet. Lizenz GPL-2.0-or-later. Die Uhr in den Screenshots ist eine Illustration, kein Foto eines echten Produkts.',
    shots: {
      'image-rating': ['Eine Frage im Design Product Review', 'Die Frage „Wie gefallen Ihnen die einzelnen Elemente der Uhr?“: Illustration einer Uhr mit fünf nummerierten Punkten, drei davon bewertet, daneben die Skala für das Lederarmband, darunter die Liste aller Elemente'],
      'image-rating-phone': ['Auf dem Smartphone', 'Dieselbe Frage auf dem Smartphone: Die Skala für das gewählte Element steht unter dem Bild'],
      'image-rating-editor': ['Der Punkte-Editor im Admin-Panel', 'Der Editor des Plugins: das Bild der Uhr mit Punkten und daneben die Liste der Elemente mit X- und Y-Feldern'],
    },
  },
};

/** Sekcja #image-cards: odpowiedzi ze zdjęciami w motywach Variants, Jewelry i Product Review (moduł image-cards). */
const CARDS = {
  pl: {
    eyebrow: 'Odpowiedzi ze zdjęciami',
    h: 'Wybór wariantów na kartach ze zdjęciem',
    p: 'W&nbsp;motywach <a href="#variants">Variants</a>, <a href="#jewelry">Jewelry</a> i&nbsp;<a href="#review">Product Review</a> odpowiedź z&nbsp;obrazem staje się kartą z&nbsp;podpisem. Działa to w&nbsp;pytaniach jednokrotnego i&nbsp;wielokrotnego wyboru oraz w&nbsp;rankingu, bez wtyczki i&nbsp;bez kodu.',
    stepsH: 'Jak zrobić takie pytanie',
    steps: [
      'W&nbsp;klasycznym edytorze pytania kliknij ołówek przy opcji odpowiedzi. Otworzy się edytor HTML. W&nbsp;pytaniu wielokrotnego wyboru zrób to samo przy podpytaniach.',
      'Przyciskiem <em>Obrazek</em> wstaw zdjęcie wariantu, a&nbsp;pod nim wpisz krótką nazwę. Najlepiej wyglądają zdjęcia o&nbsp;tych samych proporcjach.',
      'Zapisz pytanie i&nbsp;wybierz jeden z&nbsp;tych motywów w&nbsp;ustawieniach ankiety.',
    ],
    note: 'Litery A, B, C w&nbsp;motywie Variants wynikają z&nbsp;kolejności na ekranie. Przy losowej kolejności litera nie jest kodem odpowiedzi, więc analizuj kody. Każdy obraz potrzebuje podpisu lub tekstu alternatywnego, a&nbsp;w&nbsp;rankingu zawsze podpisu. Puszki i&nbsp;pierścionki na zrzutach to rendery 3D, nie zdjęcia prawdziwych produktów.',
    shots: {
      variants: ['Motyw Variants: wybór projektu do kampanii', 'Ankieta w motywie Variants: cztery projekty puszki na kartach A, B, C i D, zaznaczona karta C „Mango i imbir”'],
      jewelry: ['Motyw Jewelry: wybór pierścionka', 'Ankieta w motywie Jewelry: trzy pierścionki na kartach, zaznaczony szafir z dwoma brylantami'],
    },
  },
  en: {
    eyebrow: 'Answers with pictures',
    h: 'Choosing variants on picture cards',
    p: 'In the <a href="#variants">Variants</a>, <a href="#jewelry">Jewelry</a> and <a href="#review">Product Review</a> themes, an answer with a picture becomes a captioned card. This works in single choice, multiple choice and ranking questions, with no plugin and no code.',
    stepsH: 'How to build such a question',
    steps: [
      'In the classic question editor, click the pencil next to an answer option to open the HTML editor. In a multiple choice question, do the same with the subquestions.',
      'Use the <em>Image</em> button to insert a picture of the variant and type a short name below it. Pictures with the same proportions look best.',
      'Save the question and select one of these themes in the survey settings.',
    ],
    note: 'The letters A, B, C in the Variants theme follow the order on screen. If you randomise the answers, a letter is not the answer code, so analyse the codes. Every picture needs a caption or alternative text, and ranking questions always need a caption. The cans (with Polish labels) and rings in the screenshots are 3D renders, not photographs of real products.',
    shots: {
      variants: ['Variants theme: choosing a campaign design', 'A survey in the Variants theme: four can designs on cards A, B, C and D, with card C “Mango and ginger” selected'],
      jewelry: ['Jewelry theme: choosing a ring', 'A survey in the Jewelry theme: three rings on cards, with the sapphire with two diamonds selected'],
    },
  },
  de: {
    eyebrow: 'Antworten mit Bildern',
    h: 'Varianten auf Bildkarten auswählen',
    p: 'In den Designs <a href="#variants">Variants</a>, <a href="#jewelry">Jewelry</a> und <a href="#review">Product Review</a> wird eine Antwort mit Bild zu einer Karte mit Bildunterschrift. Das funktioniert bei Einfachauswahl, Mehrfachauswahl und Rangfolge, ohne Plugin und ohne Code.',
    stepsH: 'So legen Sie eine solche Frage an',
    steps: [
      'Im klassischen Frageneditor auf den Stift neben einer Antwortoption klicken: Der HTML-Editor öffnet sich. Bei Mehrfachauswahl gehen Sie bei den Teilfragen genauso vor.',
      'Mit der Schaltfläche <em>Bild</em> ein Bild der Variante einfügen und darunter einen kurzen Namen eingeben. Am besten wirken Bilder mit gleichem Seitenverhältnis.',
      'Frage speichern und eines dieser Designs in den Umfrage-Einstellungen auswählen.',
    ],
    note: 'Die Buchstaben A, B, C im Design Variants folgen der Reihenfolge auf dem Bildschirm. Bei zufälliger Reihenfolge ist der Buchstabe nicht der Antwortcode; werten Sie daher die Codes aus. Jedes Bild braucht eine Bildunterschrift oder einen Alternativtext, in Rangfolgen immer eine Bildunterschrift. Die Dosen (mit polnischer Beschriftung) und Ringe in den Screenshots sind 3D-Renderings, keine Fotos echter Produkte.',
    shots: {
      variants: ['Design Variants: Auswahl für eine Kampagne', 'Eine Umfrage im Design Variants: vier Dosendesigns auf den Karten A, B, C und D, ausgewählt ist Karte C „Mango und Ingwer“'],
      jewelry: ['Design Jewelry: Auswahl eines Rings', 'Eine Umfrage im Design Jewelry: drei Ringe auf Karten, ausgewählt ist der Saphir mit zwei Brillanten'],
    },
  },
};

const showcaseFigure = (shots, lang) => (name) => {
  const { jpg, webp, width, height } = showcase(name, lang);
  return `<figure class="shot-${name}">
            <picture>
              <source type="image/webp" srcset="${webp}" />
              <img src="${jpg}" width="${width}" height="${height}" loading="lazy" decoding="async" alt="${esc(shots[name][1])}" />
            </picture>
            <figcaption>${shots[name][0]}</figcaption>
          </figure>`;
};

const stepList = (t) => `<h3>${t.stepsH}</h3>
          <ol class="brand-steps">
            ${t.steps.map((st) => `<li>${st}</li>`).join('\n            ')}
          </ol>`;

function ratingSection(plugin, lang) {
  if (!plugin) return '';
  const r = RATING[lang];
  const figure = showcaseFigure(r.shots, lang);
  return `
    <section id="image-rating" aria-labelledby="rating-h">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${r.eyebrow}</span>
          <h2 id="rating-h">${r.h}</h2>
          <p>${r.p}</p>
        </div>
        <div class="brand-shots rating-shots">
          ${['image-rating', 'image-rating-phone', 'image-rating-editor'].map(figure).join('\n          ')}
        </div>
        <div class="brand-grid rating-text">
          <div class="brand-text">
            <ul class="checklist">
              ${r.list.map((li) => `<li><span>${li}</span></li>`).join('\n              ')}
            </ul>
          </div>
          <div class="brand-text">
          ${stepList(r)}
          <div class="hero-cta">
            <a class="btn btn-primary" href="${plugin.file}" download>
              ${r.download(plugin.version, kb(plugin.size))}
              ${DOWNLOAD_ICON}
            </a>
            <a class="btn btn-ghost" href="${imageRatingExample}" download>${r.example}</a>
          </div>
          <p class="muted brand-note">${r.note}</p>
          </div>
        </div>
      </div>
    </section>
`;
}

function cardsSection(lang) {
  const c = CARDS[lang];
  const figure = showcaseFigure(c.shots, lang);
  return `
    <section id="image-cards" class="section-soft" aria-labelledby="cards-h">
      <div class="container brand-grid">
        <div class="brand-text">
          <span class="eyebrow">${c.eyebrow}</span>
          <h2 id="cards-h">${c.h}</h2>
          <p class="muted">${c.p}</p>
          ${stepList(c)}
          <p class="muted brand-note">${c.note}</p>
        </div>
        <div class="brand-shots">
          ${['variants', 'jewelry'].map(figure).join('\n          ')}
        </div>
      </div>
    </section>
`;
}

/** Atrybut class z niepustych nazw (sekcje zmieniają tło naprzemiennie, zależnie od obecności sekcji wtyczki). */
const cls = (...names) => (names.filter(Boolean).length ? ` class="${names.filter(Boolean).join(' ')}"` : '');

const SHOT_SIZE = { header: [960, 450], footer: [960, 363], admin: [960, 593] };

/** Rodzina z specimens.css ma przedrostek „LC ” (bez kolizji z fontami strony). */
const specimen = (family) => `'LC ${family}', '${family}', sans-serif`;

function typeLine(t, rep, lang) {
  const s = TYPE[lang];
  const k = t.tokens;
  const headStyle = (family) => [
    `font-family:${family}`,
    `font-weight:${k.headingWeight || 700}`,
    k.headingStyle ? `font-style:${k.headingStyle}` : '',
    k.headingTransform ? `text-transform:${k.headingTransform}` : '',
  ].filter(Boolean).join(';');
  if (!rep.fonts) {
    return `<p class="tfont"><span class="tfont-label">${s.label}</span> <span class="tfont-name" style="${esc(headStyle(k.fontHeading))}">Aa</span> ${s.system}</p>`;
  }
  const { heading, body } = rep.fonts;
  const names = heading === body
    ? `<span class="tfont-name" style="${esc(headStyle(specimen(heading)))}">${esc(heading)}</span>`
    : `<span class="tfont-name" style="${esc(headStyle(specimen(heading)))}">${esc(heading)}</span> <span class="tfont-role">(${s.roles.heading})</span> · <span class="tfont-name" style="${esc(`font-family:${specimen(body)}`)}">${esc(body)}</span> <span class="tfont-role">(${s.roles.body})</span>`;
  return `<p class="tfont"><span class="tfont-label">${s.label}</span> ${names}</p>`;
}

function brandSection(plugin, lang) {
  if (!plugin) return '';
  const b = BRAND[lang];
  const available = (plugin.shots || []).map((f) => f.replace(/^branding-|\.jpg$/g, ''));
  const shots = Object.keys(SHOT_SIZE).filter((k) => available.includes(k));
  return `
    <section id="branding" aria-labelledby="brand-h">
      <div class="container brand-grid">
        <div class="brand-text">
          <span class="eyebrow">${b.eyebrow}</span>
          <h2 id="brand-h">${b.h}</h2>
          <p class="muted">${b.p}</p>
          <ul class="checklist">
            ${b.list.map((li) => `<li><span>${li}</span></li>`).join('\n            ')}
          </ul>
          <div class="hero-cta">
            <a class="btn btn-primary" href="${plugin.file}" download aria-label="${esc(b.downloadAria(plugin.version, kb(plugin.size)))}">
              ${b.download(plugin.version, kb(plugin.size))}
              ${DOWNLOAD_ICON}
            </a>
          </div>
          <h3>${b.stepsH}</h3>
          <ol class="brand-steps">
            ${b.steps.map((st) => `<li>${st}</li>`).join('\n            ')}
          </ol>
          <p class="muted brand-note">${b.note}</p>
        </div>
        <div class="brand-shots">
          ${shots.map((k) => `<figure>
            <img src="/szablony/img/branding-${k}.jpg" width="${SHOT_SIZE[k][0]}" height="${SHOT_SIZE[k][1]}" loading="lazy" decoding="async" alt="${esc(b.shots[k][1])}" />
            <figcaption>${b.shots[k][0]}</figcaption>
          </figure>`).join('\n          ')}
        </div>
      </div>
    </section>
`;
}

const swatch = (hex, label) =>
  `<li><span class="sw" style="background:${hex}" aria-hidden="true"></span><span>${esc(label)}<code>${hex}</code></span></li>`;

const DOWNLOAD_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>';

/** Szerokość podglądu w siatce .tgrid: jedna kolumna do 723 px, dwie do 1077 px, dalej trzy. */
const PREVIEW_SIZES = '(max-width: 723px) calc(100vw - 42px), (max-width: 1077px) calc(50vw - 33px), 342px';

function themeCard(t, rep, variants, lang, templates) {
  const s = S[lang];
  const k = t.tokens;
  const views = ['desktop', 'mobile', 'errors'];
  const use = USE[t.id]?.[lang];
  if (!use) throw new Error(`Motyw ${t.id}: brak opisu w USE (site-src/pages/themes.mjs)`);
  const alts = Object.fromEntries(views.map((v) => [v, s.alts[v](t.label, use)]));
  const matching = templates.filter((x) => x.theme === `lc_${t.id}`).slice(0, 3);
  return `
          <article class="tcard" id="${t.id}" aria-labelledby="${t.id}-title">
            <div class="tshot" data-theme="${t.id}">
              <picture>
                <source type="image/webp" srcset="/szablony/img/${t.id}-desktop-720.webp 720w, /szablony/img/${t.id}-desktop.webp 960w" sizes="${PREVIEW_SIZES}" />
                <img src="/szablony/img/${t.id}-desktop.jpg" width="960" height="720" loading="lazy" decoding="async"
                     alt="${esc(alts.desktop)}" data-alts='${esc(JSON.stringify(alts))}' />
              </picture>
            </div>
            <div class="tview" role="group" aria-label="${esc(s.previewOf(t.label))}">
              ${views.map((v, i) => `<button type="button" data-view="${v}" aria-pressed="${i === 0}">${s.views[v]}</button>`).join('')}
            </div>
            <div class="tbody">
              <h3 id="${t.id}-title">${esc(t.label)} <span class="tcard-dash">—</span> <span class="tcard-use">${esc(use)}</span></h3>
              <p>${esc(themeText(t, 'summary', lang))}</p>
              <ul class="tags" aria-label="${s.useCases}">${themeText(t, 'useCases', lang).map((u) => `<li>${esc(u)}</li>`).join('')}</ul>
              ${typeLine(t, rep, lang)}${matching.length ? `
              <p class="tcard-templates">${s.matching} ${matching.map((x) => `<a href="${ROUTES.templates[lang]}#${x.id}">${esc(templateTitle(x, lang))}</a>`).join(', ')}</p>` : ''}
              <ul class="swatches" aria-label="${s.palette}">
                ${swatch(k.primary, s.swatch.primary)}${swatch(k.text, s.swatch.text)}${swatch(k.bg, s.swatch.bg)}
              </ul>
              <p class="contrast">${s.contrast(rep, s.ratio)}</p>
              <div class="tdl-group">
                ${variants.map((v, i) => `<a class="btn ${i === 0 ? 'btn-primary' : 'btn-ghost'} tdl" href="/szablony/pobierz/${v.id}/lc_${t.id}.zip" download aria-label="${esc(s.downloadAria(t.label, v.label, t.id, kb(rep.sizes[v.id])))}">
                  ${DOWNLOAD_ICON}
                  LimeSurvey ${v.label} <span class="size">${kb(rep.sizes[v.id])}</span>
                </a>`).join('\n                ')}
              </div>
            </div>
          </article>`;
}

/**
 * @param {{ cfg: object, report: object[], bundles: Record<string, number>, plugin: object|null, imageRating: object|null, lang: 'pl'|'en'|'de' }} o
 * @returns {{ path: string, html: string }} ścieżka względem site/ i gotowy HTML
 */
export function renderPage({ cfg, report, bundles, plugin, imageRating, lang, templates = [] }) {
  const s = S[lang];
  const variants = cfg.variants;
  const tested = variants.map((v) => v.testedOn).join(s.and);
  const cards = cfg.themes.map((t) => themeCard(t, report.find((r) => r.id === t.id), variants, lang, templates)).join('\n');
  const names = cfg.themes.map((t) => `<code>lc_${t.id}</code>`).join(', ');
  const released = `<time datetime="${cfg.released}">${new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${cfg.released}T00:00:00Z`))}</time>`;
  const count = numberWord(lang, cfg.themes.length);

  const body = `
  <main id="main">
    <section class="hero hero-themes">
      <div class="container">
        <div>
          <span class="eyebrow">${s.eyebrow}</span>
          <h1>${s.h1}</h1>
          <p class="lead">${s.lead(count, s.ids.install, ROUTES.templates[lang], cfg.themes.length)}</p>
          <div class="hero-cta">
            ${variants.map((v, i) => `<a class="btn ${i === 0 ? 'btn-primary' : 'btn-ghost'}" href="/szablony/pobierz/${v.id}/limecontrol-motywy-ankiet-${v.id}.zip" download>
              ${s.allFor(v.label, kb(bundles[v.id]))}
              ${DOWNLOAD_ICON}
            </a>`).join('\n            ')}
          </div>
          <ul class="hero-meta">
            ${s.meta(cfg.version, released, tested).map((m) => `<li><span>${m}</span></li>`).join('\n            ')}
          </ul>
        </div>
      </div>
    </section>

    <section id="${s.ids.gallery}" class="section-soft" aria-labelledby="gallery-h">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${s.galleryEyebrow}</span>
          <h2 id="gallery-h">${s.galleryH(cfg.themes.length)}</h2>
          <p>${s.galleryP(tested)}</p>
          <p class="quick-picks"><strong>${s.quickLabel}</strong> ${s.quick.map(([id, label]) => `<a href="#${id}">${label}</a>`).join(' · ')}</p>
        </div>
        <div class="tgrid">
${cards}
        </div>
      </div>
    </section>
${ratingSection(imageRating, lang)}${cardsSection(lang)}${brandSection(plugin, lang)}
    <section id="${s.ids.a11y}"${cls(plugin && 'section-soft')} aria-labelledby="a11y-h">
      <div class="container split">
        <div>
          <span class="eyebrow">${s.a11yEyebrow}</span>
          <h2 id="a11y-h">${s.a11yH}</h2>
          ${s.a11yP.map((p) => `<p class="muted">${p}</p>`).join('\n          ')}
        </div>
        <ul class="checklist">
          ${s.a11yList.map((li) => `<li><span>${li}</span></li>`).join('\n          ')}
        </ul>
      </div>
    </section>

    <section id="${s.ids.interviewer}"${cls(!plugin && 'section-soft')} aria-labelledby="iv-h">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${s.ivEyebrow}</span>
          <h2 id="iv-h">${s.ivH}</h2>
          <p>${s.ivP(ROUTES.templates[lang], ROUTES.plugins[lang])}</p>
        </div>
        <div class="grid grid-2">
          ${s.ivCards.map(([h, p]) => `<article class="card">
            <h3 style="margin-top:0">${h}</h3>
            <p>${p}</p>
          </article>`).join('\n          ')}
        </div>
      </div>
    </section>

    <section id="${s.ids.install}"${cls('install-section', plugin && 'section-soft')} aria-labelledby="inst-h">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${s.installEyebrow}</span>
          <h2 id="inst-h">${s.installH}</h2>
          <p>${s.installP}</p>
        </div>

        <ol class="steps">
          ${s.steps.map(([h, p]) => `<li>
            <h3>${h}</h3>
            <p>${p}</p>
          </li>`).join('\n          ')}
        </ol>

        <div class="callout">
          <p>${s.callout}</p>
        </div>

        <div class="install-more">
          ${s.more.map(([h, html]) => `<div class="card">
            <h3>${h}</h3>
            ${html}
          </div>`).join('\n          ')}
        </div>
      </div>
    </section>

    <section id="${s.ids.faq}"${cls(!plugin && 'section-soft')} aria-labelledby="faq-h">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${s.faqEyebrow}</span>
          <h2 id="faq-h">${s.faqTitle}</h2>
        </div>
        <div class="faq">
          ${s.faq(names, cfg.version, tested).map(([q, a]) => `<details>
            <summary>${q}</summary>
            <p>${a}</p>
          </details>`).join('\n          ')}
        </div>
      </div>
    </section>

    <section style="padding-top:48px">
      <div class="container">
        <div class="cta">
          <h2>${s.ctaH}</h2>
          <p>${s.ctaP}</p>
          <div class="cta-actions">
            <a class="btn btn-primary" href="${APP_URL}">${s.ctaApp}</a>
            <a class="btn btn-ghost" href="${homeUrl(lang)}">${s.ctaHome}</a>
          </div>
        </div>
      </div>
    </section>
  </main>`;

  const n = cfg.themes.length;
  const url = absolute(ROUTES.themes[lang]);
  const organization = { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'LimeControl', url: `${SITE_URL}/` };
  const html = layout({
    lang,
    page: 'themes',
    title: s.title(n),
    description: s.description(n),
    ogTitle: s.ogTitle(n),
    ogDescription: s.ogDescription,
    ogImage: `/assets/og/themes-${lang}.png?v=${ASSET_VERSION}`,
    ogImageAlt: s.ogTitle(n),
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${url}#webpage`,
      url,
      name: s.title(n),
      description: s.description(n),
      inLanguage: lang,
      dateModified: PAGE_DATES.themes,
      isPartOf: { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'LimeControl', url: `${SITE_URL}/` },
      publisher: organization,
      mainEntity: {
        '@type': 'ItemList',
        name: s.listName,
        numberOfItems: n,
        itemListElement: cfg.themes.map((t, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'SoftwareSourceCode',
            '@id': `${url}#${t.id}`,
            url: `${url}#${t.id}`,
            name: t.title,
            description: themeText(t, 'summary', lang),
            version: cfg.version,
            dateModified: cfg.released,
            license: 'https://www.gnu.org/licenses/old-licenses/gpl-2.0.html',
            isAccessibleForFree: true,
            programmingLanguage: 'CSS',
            runtimePlatform: variants.map((v) => `LimeSurvey ${v.label}`),
            author: { '@id': organization['@id'] },
            image: {
              '@type': 'ImageObject',
              contentUrl: absolute(`/szablony/img/${t.id}-desktop.jpg`),
              width: 960,
              height: 720,
              caption: s.alts.desktop(t.label, USE[t.id][lang]),
            },
            encoding: variants.map((v) => ({
              '@type': 'MediaObject',
              name: `LimeSurvey ${v.label}`,
              contentUrl: absolute(`/szablony/pobierz/${v.id}/lc_${t.id}.zip`),
              encodingFormat: 'application/zip',
            })),
          },
        })),
      },
    },
    body,
    footerNote: s.footerNote(cfg.version),
    scripts: `
  <script>
    // Próbki krojów pisma wczytują się dopiero, gdy galeria jest blisko ekranu
    (function () {
      var gallery = document.querySelector('.tgrid');
      var load = function () {
        var link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = '/szablony/fonts/specimens.css';
        document.head.appendChild(link);
      };
      if (!${cfg.themes.some((t) => t.fonts)}) return;
      if (!('IntersectionObserver' in window)) return load();
      var watcher = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) { watcher.disconnect(); load(); }
      }, { rootMargin: '200px' });
      watcher.observe(gallery);
    })();
    // Przełącznik podglądu: komputer / telefon / błąd
    document.querySelectorAll('.tcard').forEach(function (card) {
      var img = card.querySelector('.tshot img');
      var source = card.querySelector('.tshot source');
      var desktopSet = source.srcset;
      var alts = JSON.parse(img.getAttribute('data-alts'));
      // Początek adresu podglądów bierzemy z obrazka: goła ścieżka katalogu w skrypcie trafiała do Google jako osobny adres.
      var base = img.getAttribute('src').replace(/desktop\.jpg$/, '');
      card.querySelectorAll('.tview button').forEach(function (b) {
        b.addEventListener('click', function () {
          var v = b.getAttribute('data-view');
          card.querySelectorAll('.tview button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          card.querySelector('.tshot').classList.toggle('is-mobile', v === 'mobile');
          source.srcset = v === 'desktop' ? desktopSet : base + v + '.webp';
          img.src = base + v + '.jpg';
          img.alt = alts[v];
          img.width = v === 'mobile' ? 390 : 960;
          img.height = v === 'mobile' ? 750 : 720;
        });
      });
    });
  </script>`,
  });
  return { path: outputPath('themes', lang), html };
}
