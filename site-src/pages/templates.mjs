// Podstrony z szablonami ankiet: site/ankiety.html (PL), site/en/templates.html (EN) i site/de/vorlagen.html (DE).
// Katalog szablonów pochodzi z survey-templates/build.mjs.
import { APP_URL, GITHUB_URL, PAGE_DATES, ROUTES, SITE_URL, absolute, esc, layout, outputPath } from '../chrome.mjs';
import { TEMPLATES_DE, categoryLabel, localized } from './data.de.mjs';

const templateText = (t, field, lang) => localized(t, field, lang, TEMPLATES_DE, 'Vorlage');

const kb = (n) => `${Math.max(1, Math.round(n / 1024))} kB`;
const NUMBER_WORDS = {
  pl: { 10: 'Dziesięć', 11: 'Jedenaście', 12: 'Dwanaście', 13: 'Trzynaście', 14: 'Czternaście', 15: 'Piętnaście' },
  en: { 10: 'Ten', 11: 'Eleven', 12: 'Twelve', 13: 'Thirteen', 14: 'Fourteen', 15: 'Fifteen' },
  de: { 10: 'Zehn', 11: 'Elf', 12: 'Zwölf', 13: 'Dreizehn', 14: 'Vierzehn', 15: 'Fünfzehn' },
};
const MODE_LABEL = { cawi: 'CAWI', cati: 'CATI', capi: 'CAPI' };
/** Po polsku liczebniki 2–4, 22–24, 32–34… łączą się z mianownikiem („23 szablony”), pozostałe z dopełniaczem. */
const plFew = (n) => n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20);

const S = {
  pl: {
    title: 'Darmowe szablony i przykładowe ankiety dla LimeSurvey — LimeControl',
    description: (n) => `${n} ${plFew(n) ? 'darmowe szablony' : 'darmowych szablonów'} i przykładowych ankiet PL/EN dla LimeSurvey 6 i 7: NPS, CSAT, HR, e-commerce, kurierzy, banki, finanse, zgłoszenie szkody, CATI i CAPI.`,
    ogDescription: (n) => `${n} ${plFew(n) ? 'darmowe szablony' : 'darmowych szablonów'} ankiet dla LimeSurvey 6 i 7 w dwóch językach: NPS, CSAT, zaangażowanie pracowników, ewaluacja szkoleń, satysfakcja pacjenta, SUS, test koncepcji, wywiady CATI i CAPI oraz szablony dla firm kurierskich, sklepów internetowych, banków, usług finansowych i ubezpieczycieli. Pobierz plik .lss i zaimportuj.`,
    ogTitle: 'Szablony ankiet dla LimeSurvey — gotowe do importu, PL + EN',
    listName: 'Szablony ankiet dla LimeSurvey od LimeControl',
    eyebrow: 'Szablony ankiet dla LimeSurvey',
    h1: 'Gotowe ankiety w dwóch językach — <span class="lime">import jednym plikiem</span>.',
    lead: (n, how, total) => `${n} ${plFew(total) ? 'darmowe kwestionariusze' : 'darmowych kwestionariuszy'} po polsku i&nbsp;angielsku: od NPS i&nbsp;satysfakcji klienta, przez badania pracownicze i&nbsp;ewaluacje, po szkielety wywiadów telefonicznych (CATI) i&nbsp;terenowych (CAPI). Do tego szablony dla firm kurierskich, e-commerce, banków, usług finansowych i&nbsp;ubezpieczycieli — z&nbsp;formularzem zgłoszenia szkody, do którego zdjęcia dodasz prosto z&nbsp;aparatu telefonu. Każdy ma logikę warunkową, gotowe treści zaproszeń i&nbsp;dobrany motyw. <a href="#${how}">Jak zaimportować</a>.`,
    downloadAll: (size) => `Pobierz wszystkie (ZIP, ${size})`,
    importInApp: 'Importuj w aplikacji',
    meta: (versions) => ['Polski + angielski', `LimeSurvey ${versions}`, 'Logika warunkowa', 'Treści e-maili w komplecie', 'Licencja CC0 — bez ograniczeń'],
    and: ' i ',
    ids: { gallery: 'szablony', inside: 'zawartosc', how: 'import', fieldwork: 'cati-capi' },
    galleryEyebrow: 'Biblioteka',
    galleryH: 'Wybierz szablon',
    galleryP: `Każdy szablon zaimportowaliśmy i&nbsp;wypełniliśmy od początku do końca w&nbsp;przeglądarce, w&nbsp;obu językach, na LimeSurvey 6.15.12 i&nbsp;7.10.0. Na 7.16.0 sprawdziliśmy import, aktywację i&nbsp;otwarcie każdej ankiety.`,
    filterLabel: 'Filtruj szablony według kategorii',
    all: 'Wszystkie',
    questions: (n) => `${n} ${n === 1 ? 'pytanie' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'pytania' : 'pytań'}`,
    minutes: (n) => `ok. ${n} min`,
    theme: 'Motyw',
    modes: 'Tryb realizacji',
    previewAlt: (t) => `Podgląd ankiety „${t}” w LimeSurvey`,
    download: 'Pobierz .lss',
    downloadAria: (t, size) => `Pobierz szablon „${t}” (plik .lss, ${size})`,
    insideEyebrow: 'W każdym szablonie',
    insideH: 'Więcej niż lista pytań',
    insideP: 'Szablony powstają z czytelnych definicji JSON i&nbsp;są budowane tym samym skryptem, który je sprawdza. Możesz je dowolnie zmieniać w&nbsp;LimeSurvey po imporcie.',
    insideList: [
      '<strong>Dwa języki w&nbsp;jednym pliku</strong> — polski jako bazowy i&nbsp;angielski jako dodatkowy; respondent przełącza język na stronie ankiety.',
      '<strong>Logika warunkowa</strong> — pytania pogłębiające zależą od oceny (np. inne pytanie dla krytyków i&nbsp;promotorów NPS).',
      '<strong>Pola wyliczane</strong> — segment NPS i&nbsp;wynik SUS (0–100) zapisują się w&nbsp;odpowiedziach, gotowe do eksportu.',
      '<strong>Kody przyjazne analizie</strong> — krótkie kody pytań, skale z&nbsp;wartościami liczbowymi 1–5 i&nbsp;0–10.',
      '<strong>Zdjęcia z&nbsp;telefonu</strong> — formularze zgłoszenia szkody i&nbsp;reklamacji przesyłki mają pytanie „Przesyłanie plików”: zdjęcie prosto z&nbsp;aparatu albo z&nbsp;galerii (JPG, PNG, HEIC, PDF, do 10&nbsp;MB), z&nbsp;tytułem i&nbsp;opisem.',
      '<strong>Treści e-maili</strong> — zaproszenie, przypomnienie, potwierdzenie i&nbsp;rejestracja w&nbsp;obu językach.',
      '<strong>Dobrany motyw</strong> — jeśli masz zainstalowany wskazany motyw LimeControl, ankieta użyje go od razu; jeśli nie, LimeSurvey wybierze motyw domyślny.',
      '<strong>Prywatność domyślnie</strong> — odpowiedzi anonimowe, bez adresów IP i&nbsp;znaczników czasu. Wyjątki: szablony CATI/CAPI zapisują czas do kontroli jakości, a&nbsp;formularze zgłoszenia szkody i&nbsp;reklamacji — datę zgłoszenia i&nbsp;dane kontaktowe, z&nbsp;klauzulą RODO do uzupełnienia.',
    ],
    howEyebrow: 'Import',
    howH: 'Trzy sposoby na import',
    how: [
      ['W aplikacji LimeControl', `Połącz się ze swoją instancją i&nbsp;otwórz <em>Ankiety → Biblioteka szablonów</em>. Wybierz szablon i&nbsp;dotknij <strong>Importuj</strong> — ankieta pojawi się na liście jako nieaktywna, gotowa do edycji. <a href="${APP_URL}">Otwórz aplikację</a>.`],
      ['W panelu LimeSurvey', 'Pobierz plik <code>.lss</code>. W&nbsp;panelu wybierz <em>Ankiety → Utwórz ankietę → Importuj</em>, wskaż plik i&nbsp;kliknij <strong>Importuj ankietę</strong>.'],
      ['Przez API RemoteControl 2', 'Wywołaj <code>import_survey</code> z&nbsp;zawartością pliku zakodowaną w&nbsp;base64 i&nbsp;typem <code>lss</code>. Tak działa import w&nbsp;LimeControl i&nbsp;skrypt <code>survey-templates/verify.mjs</code> z&nbsp;repozytorium.'],
    ],
    howNote: 'Po imporcie ankieta jest <strong>nieaktywna</strong>. Uzupełnij teksty w&nbsp;nawiasach kwadratowych (nazwa firmy, temat badania), ustaw administratora i&nbsp;aktywuj ją — w&nbsp;panelu albo w&nbsp;LimeControl.',
    fwEyebrow: 'CATI i CAPI',
    fwH: 'Szkielety wywiadów dla ankieterów',
    fwP: (themes, plugins) => `Szablony <strong>CATI</strong> i <strong>CAPI</strong> mają skrypty do odczytania, wynik kontaktu, zgodę respondenta i&nbsp;blok notatek ankietera. Najlepiej wyglądają z&nbsp;<a href="${themes}">motywami CATI i&nbsp;CAPI</a>, które wyróżniają wskazówki dla ankietera i&nbsp;trzymają przyciski nawigacji przy dolnej krawędzi ekranu.`,
    fwCards: (plugins) => [
      ['Pola uczestnika w szablonie CATI', 'Szablon definiuje cztery atrybuty uczestnika: <em>Telefon</em>, <em>Status kontaktu</em>, <em>Termin oddzwonienia</em> i&nbsp;<em>Notatka ankietera</em>. Przy inicjalizacji tabeli uczestników w&nbsp;LimeControl zaznacz „Utwórz pola z&nbsp;szablonu”.'],
      ['Wywiad za wywiadem na tablecie', 'W&nbsp;LimeControl otwórz ankietę w&nbsp;trybie CAPI — po zakończeniu wywiadu ankieta zaczyna się od nowa, bez danych poprzedniego respondenta.'],
      ['Kolejka rozmów, przydziały i kwoty', `Kolejkę rozmów i oddzwonienia przez własną telefonię daje darmowa <a href="${plugins}#LimeControlCati">wtyczka CATI dla LimeSurvey</a> (wydanie pilotażowe). Przydziały ankieterów CAPI, zarządzaną telefonię VoIP i kwoty między trybami zapewnia płatne konto StrefaAnkiet.`],
    ],
    faqTitle: 'Pytania i odpowiedzi',
    faq: [
      ['Czy mogę zmieniać szablony i&nbsp;używać ich komercyjnie?', 'Tak. Szablony są udostępnione na licencji CC0&nbsp;1.0 — możesz je kopiować, zmieniać i&nbsp;wykorzystywać w&nbsp;dowolnym celu, bez podawania źródła. Kwestionariusz SUS pochodzi od Johna Brooke’a (1986) i&nbsp;jest powszechnie dostępny do użytku.'],
      ['Czym jest plik .lss i&nbsp;czy import nadpisze moje ankiety?', 'Plik <code>.lss</code> to struktura ankiety w&nbsp;formacie XML: grupy, pytania, odpowiedzi, warunki, tłumaczenia, ustawienia i&nbsp;treści e-maili. Nie zawiera odpowiedzi respondentów. Import tworzy nową, nieaktywną ankietę z&nbsp;własnym numerem i&nbsp;nie zmienia istniejących.'],
      ['Z&nbsp;jakimi wersjami LimeSurvey działają?', 'Sprawdziliśmy je na LimeSurvey 6.15.12, 7.10.0 i&nbsp;7.16.0. Pliki mają format struktury ankiety używany od LimeSurvey&nbsp;4, więc powinny zaimportować się także w&nbsp;wersjach 4 i&nbsp;5 — tych jednak nie testowaliśmy.'],
      ['Czy szablony są też w&nbsp;innych językach?', 'Nie, każdy ma polski i&nbsp;angielski. Inny język dodasz po imporcie: w&nbsp;<em>Ustawienia ankiety → Ogólne</em> dopisz go do dodatkowych języków, a&nbsp;teksty przetłumacz w&nbsp;LimeSurvey (<a href="https://www.limesurvey.org/manual/Quick-translation/pl" target="_blank" rel="noopener">instrukcja LimeSurvey</a>). Logika, kody i&nbsp;skale zostają bez zmian.'],
      ['Potrzebuję tylko jednego języka. Jak usunąć drugi?', 'Po imporcie otwórz <em>Ustawienia ankiety → Ogólne</em> i&nbsp;usuń język z&nbsp;listy „Dodatkowe języki”. Aby zmienić język bazowy, skopiuj ankietę i&nbsp;wybierz nowy język bazowy w&nbsp;ustawieniach kopii.'],
      ['Ankieta po imporcie nie ma motywu LimeControl', `Szablon wskazuje sugerowany motyw (np. <code>lc_medical</code>). Jeśli nie jest zainstalowany, LimeSurvey użyje motywu domyślnego. <a href="${ROUTES.themes.pl}">Pobierz motywy</a>, zainstaluj i&nbsp;wybierz motyw w&nbsp;ustawieniach ankiety albo w&nbsp;LimeControl.`],
      ['Jak działa dodawanie zdjęć w&nbsp;formularzu szkody?', 'Pytanie „Przesyłanie plików” przyjmuje do 10 zdjęć lub dokumentów (JPG, PNG, HEIC, PDF, do 10&nbsp;MB każdy), a&nbsp;do każdego pliku można dodać tytuł i&nbsp;opis. Na telefonie przycisk przesyłania pozwala zrobić zdjęcie aparatem albo wybrać je z&nbsp;galerii. Pliki zapisują się na serwerze LimeSurvey razem z&nbsp;odpowiedzią, w&nbsp;aktywnej ankiecie. Limity zmienisz w&nbsp;atrybutach pytania — sprawdź też, czy ustawienia PHP serwera (<code>upload_max_filesize</code>, <code>post_max_size</code>) pozwalają na pliki tej wielkości.'],
      ['Jak zaproponować nowy szablon albo poprawkę?', `Definicje szablonów to pliki JSON w&nbsp;katalogu <code>survey-templates/templates</code> w&nbsp;<a href="${GITHUB_URL}" target="_blank" rel="noopener">repozytorium LimeControl</a>. Zgłoś propozycję lub wyślij pull request — skrypt budujący sam sprawdzi poprawność pliku.`],
    ],
    ctaH: 'Zaimportuj szablon z telefonu',
    ctaP: 'W LimeControl wybierasz szablon, importujesz go do swojej instancji i&nbsp;aktywujesz ankietę.',
    ctaApp: 'Otwórz aplikację',
    ctaThemes: 'Zobacz motywy ankiet',
    footerNote: (v) => `Szablony ankiet w wersji ${v}, licencja CC0 1.0.`,
  },
  en: {
    title: 'Free survey templates and examples for LimeSurvey — LimeControl',
    description: (n) => `${n} free EN/PL survey templates and example surveys for LimeSurvey 6 and 7: NPS, CSAT, HR, e-commerce, courier, banking, finance, insurance claims, CATI and CAPI.`,
    ogDescription: (n) => `${n} free survey templates for LimeSurvey 6 and 7 in two languages: NPS, CSAT, employee engagement, training evaluation, patient satisfaction, SUS, concept test, CATI and CAPI interviews, plus templates for courier companies, online stores, banks, financial services and insurers. Download the .lss file and import it.`,
    ogTitle: 'Survey templates for LimeSurvey — ready to import, EN + PL',
    listName: 'Survey templates for LimeSurvey by LimeControl',
    eyebrow: 'Survey templates for LimeSurvey',
    h1: 'Ready-made surveys in two languages — <span class="lime">one file to import</span>.',
    lead: (n, how) => `${n} free questionnaires in English and Polish: from NPS and customer satisfaction, through employee surveys and evaluations, to telephone (CATI) and field (CAPI) interview skeletons. There are also templates for courier companies, e-commerce, banks, financial services and insurers — including a claim form that takes photos straight from the phone camera. Each one comes with conditional logic, ready-made invitation emails and a matching theme. <a href="#${how}">How to import</a>.`,
    downloadAll: (size) => `Download all (ZIP, ${size})`,
    importInApp: 'Import in the app',
    meta: (versions) => ['English + Polish', `LimeSurvey ${versions}`, 'Conditional logic', 'Email texts included', 'CC0 licence — no restrictions'],
    and: ' and ',
    ids: { gallery: 'templates', inside: 'whats-inside', how: 'import', fieldwork: 'cati-capi' },
    galleryEyebrow: 'Library',
    galleryH: 'Choose a template',
    galleryP: `We imported every template and completed it from start to finish in a browser, in both languages, on LimeSurvey 6.15.12 and 7.10.0. On 7.16.0 we checked that every survey imports, activates and opens.`,
    filterLabel: 'Filter templates by category',
    all: 'All',
    questions: (n) => `${n} ${n === 1 ? 'question' : 'questions'}`,
    minutes: (n) => `about ${n} min`,
    theme: 'Theme',
    modes: 'Mode',
    previewAlt: (t) => `Preview of the “${t}” survey in LimeSurvey`,
    download: 'Download .lss',
    downloadAria: (t, size) => `Download the “${t}” template (.lss file, ${size})`,
    insideEyebrow: 'In every template',
    insideH: 'More than a list of questions',
    insideP: 'The templates are generated from readable JSON definitions and built by the same script that validates them. After importing you can change anything in LimeSurvey.',
    insideList: [
      '<strong>Two languages in one file</strong> — Polish as the base language and English as an additional one; respondents switch languages on the survey page.',
      '<strong>Conditional logic</strong> — follow-up questions depend on the rating (e.g. a different question for NPS detractors and promoters).',
      '<strong>Computed fields</strong> — the NPS segment and the SUS score (0–100) are stored with the responses, ready for export.',
      '<strong>Analysis-friendly codes</strong> — short question codes and scales with numeric values 1–5 and 0–10.',
      '<strong>Photos from a phone</strong> — the insurance claim and parcel complaint forms use a file upload question: a photo straight from the camera or the gallery (JPG, PNG, HEIC, PDF, up to 10&nbsp;MB), with a title and a description.',
      '<strong>Email texts</strong> — invitation, reminder, confirmation and registration in both languages.',
      '<strong>A matching theme</strong> — if the suggested LimeControl theme is installed, the survey uses it straight away; if not, LimeSurvey picks the default theme.',
      '<strong>Private by default</strong> — anonymous responses, no IP addresses or timestamps. Exceptions: the CATI/CAPI templates record timing for quality control, and the claim and complaint forms record the submission date and ask for contact details, with a GDPR notice for you to complete.',
    ],
    howEyebrow: 'Import',
    howH: 'Three ways to import',
    how: [
      ['In the LimeControl app', `Connect to your instance and open <em>Surveys → Template library</em>. Pick a template and tap <strong>Import</strong> — the survey appears in the list as inactive, ready for editing. <a href="${APP_URL}">Open the app</a>.`],
      ['In the LimeSurvey admin panel', 'Download the <code>.lss</code> file. In the panel choose <em>Surveys → Create survey → Import</em>, select the file and click <strong>Import survey</strong>.'],
      ['Through the RemoteControl 2 API', 'Call <code>import_survey</code> with the file content encoded in base64 and the type <code>lss</code>. This is how the import in LimeControl and the <code>survey-templates/verify.mjs</code> script in the repository work.'],
    ],
    howNote: 'After import the survey is <strong>inactive</strong>. Fill in the texts in square brackets (company name, study topic), set the administrator and activate it — in the panel or in LimeControl.',
    fwEyebrow: 'CATI and CAPI',
    fwH: 'Interview skeletons for interviewers',
    fwP: (themes, plugins) => `The <strong>CATI</strong> and <strong>CAPI</strong> templates include scripts to read out, the call outcome, respondent consent and an interviewer notes block. They look best with the <a href="${themes}">CATI and CAPI themes</a>, which highlight interviewer instructions and keep the navigation buttons at the bottom of the screen.`,
    fwCards: (plugins) => [
      ['Participant fields in the CATI template', 'The template defines four participant attributes: <em>Phone</em>, <em>Contact status</em>, <em>Callback time</em> and <em>Interviewer note</em>. When initialising the participant table in LimeControl, tick “Create fields from the template”.'],
      ['Interview after interview on a tablet', 'In LimeControl open the survey in CAPI mode — when an interview is finished the survey starts again, without the previous respondent’s data.'],
      ['Call queue, assignments and quotas', `The free <a href="${plugins}#LimeControlCati">CATI plugin for LimeSurvey</a> (pilot release) adds a call queue and callbacks through your own phone service. CAPI interviewer assignments, managed VoIP telephony and quotas across modes come with a paid StrefaAnkiet account.`],
    ],
    faqTitle: 'Questions and answers',
    faq: [
      ['May I modify the templates and use them commercially?', 'Yes. The templates are released under CC0&nbsp;1.0 — you may copy, change and use them for any purpose, without attribution. The SUS questionnaire was created by John Brooke (1986) and is freely available for use.'],
      ['What is an .lss file, and will the import overwrite my surveys?', 'An <code>.lss</code> file holds the structure of a survey as XML: groups, questions, answers, conditions, translations, settings and email texts. It contains no responses. The import creates a new, inactive survey with its own ID and leaves your existing surveys unchanged.'],
      ['Which LimeSurvey versions do they work with?', 'We tested them on LimeSurvey 6.15.12, 7.10.0 and 7.16.0. The files use the survey structure format introduced in LimeSurvey&nbsp;4, so they should also import in versions 4 and 5 — but we have not tested those.'],
      ['Are the templates available in other languages?', 'No, each one comes in English and Polish. To add a language after the import, open <em>Survey settings → General</em>, put it on the list of additional languages and translate the texts in LimeSurvey (<a href="https://www.limesurvey.org/manual/Quick-translation" target="_blank" rel="noopener">LimeSurvey manual</a>). The logic, codes and scales stay as they are.'],
      ['I only need one language. How do I remove the other?', 'After importing, open <em>Survey settings → General</em> and remove the language from “Additional languages”. To change the base language, copy the survey and choose a new base language in the copy’s settings.'],
      ['The imported survey does not use a LimeControl theme', `The template names a suggested theme (e.g. <code>lc_medical</code>). If it is not installed, LimeSurvey uses the default theme. <a href="${ROUTES.themes.en}">Download the themes</a>, install them and select the theme in the survey settings or in LimeControl.`],
      ['How does adding photos to the claim form work?', 'The file upload question accepts up to 10 photos or documents (JPG, PNG, HEIC, PDF, up to 10&nbsp;MB each), and respondents can add a title and a description to each file. On a phone the upload button lets them take a photo with the camera or pick one from the gallery. Files are stored on the LimeSurvey server with the response, in an active survey. You can change the limits in the question attributes — also check that the server’s PHP settings (<code>upload_max_filesize</code>, <code>post_max_size</code>) allow files of that size.'],
      ['How do I suggest a new template or a fix?', `The template definitions are JSON files in the <code>survey-templates/templates</code> directory of the <a href="${GITHUB_URL}" target="_blank" rel="noopener">LimeControl repository</a>. Open an issue or send a pull request — the build script validates the file for you.`],
    ],
    ctaH: 'Import a template from your phone',
    ctaP: 'In LimeControl you pick a template, import it into your instance and activate the survey.',
    ctaApp: 'Open the app',
    ctaThemes: 'See the survey themes',
    footerNote: (v) => `Survey templates version ${v}, licensed under CC0 1.0.`,
  },
  de: {
    title: 'Kostenlose Umfragevorlagen und Beispiele für LimeSurvey — LimeControl',
    description: (n) => `${n} kostenlose Umfragevorlagen und Beispielumfragen (EN/PL) für LimeSurvey 6 und 7: NPS, CSAT, HR, E-Commerce, Paketdienste, Banken, Finanzen, Schadenmeldung, CATI, CAPI.`,
    ogDescription: (n) => `${n} kostenlose Umfragevorlagen für LimeSurvey 6 und 7 in zwei Sprachen (Englisch und Polnisch): NPS, CSAT, Mitarbeiterengagement, Schulungsevaluation, Patientenzufriedenheit, SUS, Konzepttest, CATI- und CAPI-Interviews sowie Vorlagen für Paketdienste, Onlineshops, Banken, Finanzdienstleister und Versicherer. .lss-Datei herunterladen und importieren.`,
    ogTitle: 'Umfragevorlagen für LimeSurvey — importfertig, EN + PL',
    listName: 'Umfragevorlagen für LimeSurvey von LimeControl',
    eyebrow: 'Umfragevorlagen für LimeSurvey',
    h1: 'Fertige Umfragen in zwei Sprachen — <span class="lime">mit einer Datei importiert</span>.',
    lead: (n, how) => `${n} kostenlose Fragebögen auf Englisch und Polnisch: von NPS und Kundenzufriedenheit über Mitarbeiterbefragungen und Evaluationen bis zu Gerüsten für Telefon- (CATI) und Feldinterviews (CAPI). Dazu kommen Vorlagen für Paketdienste, E-Commerce, Banken, Finanzdienstleister und Versicherer — mit einer Schadenmeldung, in die Fotos direkt aus der Handykamera gelangen. Jeder bringt Bedingungslogik, fertige Einladungstexte und ein passendes Design mit. Eine deutsche Fassung ergänzen Sie in LimeSurvey als weitere Sprache. <a href="#${how}">So importieren Sie</a>.`,
    downloadAll: (size) => `Alle herunterladen (ZIP, ${size})`,
    importInApp: 'In der App importieren',
    meta: (versions) => ['Englisch + Polnisch', `LimeSurvey ${versions}`, 'Bedingungslogik', 'E-Mail-Texte inklusive', 'CC0-Lizenz — ohne Einschränkungen'],
    and: ' und ',
    ids: { gallery: 'vorlagen', inside: 'inhalt', how: 'import', fieldwork: 'cati-capi' },
    galleryEyebrow: 'Bibliothek',
    galleryH: 'Wählen Sie eine Vorlage',
    galleryP: `Jede Vorlage haben wir importiert und im Browser von Anfang bis Ende ausgefüllt, in beiden Sprachen, mit LimeSurvey 6.15.12 und 7.10.0. Mit 7.16.0 haben wir Import, Aktivierung und Aufruf jeder Umfrage geprüft.`,
    filterLabel: 'Vorlagen nach Kategorie filtern',
    all: 'Alle',
    questions: (n) => `${n} ${n === 1 ? 'Frage' : 'Fragen'}`,
    minutes: (n) => `ca. ${n} Min.`,
    theme: 'Design',
    modes: 'Erhebungsmodus',
    previewAlt: (t) => `Vorschau der Umfrage „${t}“ in LimeSurvey`,
    download: '.lss herunterladen',
    downloadAria: (t, size) => `Vorlage „${t}“ herunterladen (.lss-Datei, ${size})`,
    insideEyebrow: 'In jeder Vorlage',
    insideH: 'Mehr als eine Liste von Fragen',
    insideP: 'Die Vorlagen entstehen aus lesbaren JSON-Definitionen und werden vom selben Skript gebaut, das sie prüft. Nach dem Import können Sie in LimeSurvey alles ändern.',
    insideList: [
      '<strong>Zwei Sprachen in einer Datei</strong> — Polnisch als Basissprache und Englisch als zusätzliche; Befragte wechseln die Sprache auf der Umfrageseite. Deutsch fügen Sie als weitere Sprache hinzu.',
      '<strong>Bedingungslogik</strong> — Nachfragen hängen von der Bewertung ab (z.&nbsp;B. eine andere Frage für NPS-Kritiker und -Promotoren).',
      '<strong>Berechnete Felder</strong> — das NPS-Segment und der SUS-Wert (0–100) werden mit den Antworten gespeichert, bereit für den Export.',
      '<strong>Analysefreundliche Codes</strong> — kurze Fragecodes und Skalen mit numerischen Werten 1–5 und 0–10.',
      '<strong>Fotos vom Smartphone</strong> — die Schadenmeldung und die Paketreklamation nutzen eine Datei-Upload-Frage: ein Foto direkt aus der Kamera oder der Galerie (JPG, PNG, HEIC, PDF, bis 10&nbsp;MB), mit Titel und Beschreibung.',
      '<strong>E-Mail-Texte</strong> — Einladung, Erinnerung, Bestätigung und Registrierung in beiden Sprachen.',
      '<strong>Ein passendes Design</strong> — ist das vorgeschlagene LimeControl-Design installiert, nutzt die Umfrage es sofort; andernfalls wählt LimeSurvey das Standarddesign.',
      '<strong>Datensparsam voreingestellt</strong> — anonyme Antworten, ohne IP-Adressen und Zeitstempel. Ausnahmen: Die CATI/CAPI-Vorlagen speichern Zeiten für die Qualitätskontrolle, Schadenmeldung und Reklamation speichern das Meldedatum und fragen Kontaktdaten ab — mit einem DSGVO-Hinweis, den Sie ergänzen.',
    ],
    howEyebrow: 'Import',
    howH: 'Drei Wege zum Import',
    how: [
      ['In der App LimeControl', `Verbinden Sie sich mit Ihrer Instanz und öffnen Sie <em>Surveys → Template library</em>. Vorlage wählen und auf <strong>Import</strong> tippen — die Umfrage erscheint inaktiv in der Liste, bereit zur Bearbeitung. <a href="${APP_URL}">App öffnen</a>.`],
      ['Im LimeSurvey-Admin-Panel', 'Laden Sie die <code>.lss</code>-Datei herunter. Wählen Sie im Panel <em>Umfragen → Umfrage erstellen → Importieren</em>, wählen Sie die Datei und klicken Sie auf <strong>Umfrage importieren</strong>.'],
      ['Über die RemoteControl-2-API', 'Rufen Sie <code>import_survey</code> mit dem base64-codierten Dateiinhalt und dem Typ <code>lss</code> auf. So funktionieren der Import in LimeControl und das Skript <code>survey-templates/verify.mjs</code> im Repository.'],
    ],
    howNote: 'Nach dem Import ist die Umfrage <strong>inaktiv</strong>. Füllen Sie die Texte in eckigen Klammern aus (Firmenname, Studienthema), legen Sie den Administrator fest und aktivieren Sie sie — im Panel oder in LimeControl.',
    fwEyebrow: 'CATI und CAPI',
    fwH: 'Interviewgerüste für Interviewer',
    fwP: (themes, plugins) => `Die Vorlagen <strong>CATI</strong> und <strong>CAPI</strong> enthalten vorzulesende Skripte, das Kontaktergebnis, die Einwilligung der befragten Person und einen Block für Interviewernotizen. Am besten wirken sie mit den <a href="${themes}">Designs CATI und CAPI</a>, die Interviewer-Hinweise hervorheben und die Navigationsbuttons am unteren Bildschirmrand halten.`,
    fwCards: (plugins) => [
      ['Teilnehmerfelder in der CATI-Vorlage', 'Die Vorlage definiert vier Teilnehmerattribute: <em>Telefon</em>, <em>Kontaktstatus</em>, <em>Rückrufzeit</em> und <em>Interviewernotiz</em>. Setzen Sie beim Initialisieren der Teilnehmertabelle in LimeControl das Häkchen bei „Create fields from the template“.'],
      ['Interview nach Interview auf dem Tablet', 'Öffnen Sie die Umfrage in LimeControl im CAPI-Modus — nach jedem Interview beginnt die Umfrage neu, ohne die Daten der vorherigen befragten Person.'],
      ['Anrufwarteschlange, Zuteilungen und Quoten', `Das kostenlose <a href="${plugins}#LimeControlCati">CATI-Plugin für LimeSurvey</a> (Pilotversion) ergänzt eine Anrufwarteschlange und Rückrufe über Ihre eigene Telefonie. CAPI-Zuteilungen, verwaltete VoIP-Telefonie und modusübergreifende Quoten bietet ein kostenpflichtiges StrefaAnkiet-Konto.`],
    ],
    faqTitle: 'Fragen und Antworten',
    faq: [
      ['Darf ich die Vorlagen ändern und kommerziell nutzen?', 'Ja. Die Vorlagen stehen unter CC0&nbsp;1.0 — Sie dürfen sie kopieren, ändern und für jeden Zweck nutzen, ohne Quellenangabe. Der SUS-Fragebogen stammt von John Brooke (1986) und ist frei nutzbar.'],
      ['Was ist eine .lss-Datei, und überschreibt der Import meine Umfragen?', 'Eine <code>.lss</code>-Datei enthält die Struktur einer Umfrage als XML: Gruppen, Fragen, Antworten, Bedingungen, Übersetzungen, Einstellungen und E-Mail-Texte. Antworten von Befragten sind nicht enthalten. Der Import legt eine neue, inaktive Umfrage mit eigener ID an und lässt vorhandene Umfragen unverändert.'],
      ['Mit welchen LimeSurvey-Versionen funktionieren sie?', 'Getestet haben wir sie mit LimeSurvey 6.15.12, 7.10.0 und 7.16.0. Die Dateien nutzen das seit LimeSurvey&nbsp;4 verwendete Strukturformat und sollten sich daher auch in den Versionen 4 und 5 importieren lassen — diese haben wir aber nicht getestet.'],
      ['Gibt es die Vorlagen auf Deutsch?', 'Noch nicht — die Vorlagen enthalten Englisch und Polnisch. Fügen Sie nach dem Import unter <em>Umfrageeinstellungen → Allgemein</em> Deutsch als zusätzliche Sprache hinzu und übersetzen Sie die Texte in LimeSurvey (<a href="https://www.limesurvey.org/manual/Quick-translation/de" target="_blank" rel="noopener">LimeSurvey-Handbuch</a>); Logik, Codes und Skalen bleiben dabei erhalten.'],
      ['Ich brauche nur eine Sprache. Wie entferne ich die andere?', 'Öffnen Sie nach dem Import <em>Umfrageeinstellungen → Allgemein</em> und entfernen Sie die Sprache aus „Zusätzliche Sprachen“. Um die Basissprache zu ändern, kopieren Sie die Umfrage und wählen in den Einstellungen der Kopie eine neue Basissprache.'],
      ['Die importierte Umfrage nutzt kein LimeControl-Design', `Die Vorlage nennt ein vorgeschlagenes Design (z.&nbsp;B. <code>lc_medical</code>). Ist es nicht installiert, verwendet LimeSurvey das Standarddesign. <a href="${ROUTES.themes.de}">Designs herunterladen</a>, installieren und das Design in den Umfrageeinstellungen oder in LimeControl wählen.`],
      ['Wie funktioniert das Hinzufügen von Fotos in der Schadenmeldung?', 'Die Datei-Upload-Frage nimmt bis zu 10 Fotos oder Dokumente an (JPG, PNG, HEIC, PDF, je bis 10&nbsp;MB), und zu jeder Datei lassen sich Titel und Beschreibung ergänzen. Auf dem Smartphone öffnet die Upload-Schaltfläche die Kamera oder die Galerie. Die Dateien werden mit der Antwort auf dem LimeSurvey-Server gespeichert, in einer aktiven Umfrage. Die Grenzen ändern Sie in den Frageattributen — prüfen Sie außerdem, ob die PHP-Einstellungen des Servers (<code>upload_max_filesize</code>, <code>post_max_size</code>) Dateien dieser Größe erlauben.'],
      ['Wie schlage ich eine neue Vorlage oder eine Korrektur vor?', `Die Vorlagendefinitionen sind JSON-Dateien im Verzeichnis <code>survey-templates/templates</code> des <a href="${GITHUB_URL}" target="_blank" rel="noopener">LimeControl-Repositorys</a>. Eröffnen Sie ein Issue oder senden Sie einen Pull Request — das Build-Skript prüft die Datei selbst.`],
    ],
    ctaH: 'Importieren Sie eine Vorlage vom Smartphone',
    ctaP: 'In LimeControl wählen Sie eine Vorlage, importieren sie in Ihre Instanz und aktivieren die Umfrage.',
    ctaApp: 'App öffnen',
    ctaThemes: 'Umfrage-Designs ansehen',
    footerNote: (v) => `Umfragevorlagen in Version ${v}, lizenziert unter CC0 1.0.`,
  },
};

const DOWNLOAD_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>';

function card(t, catalog, lang) {
  const s = S[lang];
  const category = catalog.categories.find((c) => c.id === t.category);
  const theme = t.theme ? catalog.themes.find((x) => x.id === t.theme) : null;
  const title = templateText(t, 'title', lang);
  const img = t.preview
    ? `<img src="/ankiety/img/${t.id}.jpg" width="960" height="720" loading="lazy" decoding="async" alt="${esc(s.previewAlt(title))}" />`
    : `<span class="tshot-empty" aria-hidden="true">${esc(categoryLabel(category, lang))}</span>`;
  return `
          <article class="tcard" id="${t.id}" data-category="${t.category}" aria-labelledby="${t.id}-title">
            <div class="tshot">${img}</div>
            <div class="tbody">
              <ul class="tags" aria-label="${s.modes}">
                <li class="tag-cat">${esc(categoryLabel(category, lang))}</li>
                ${t.modes.map((m) => `<li class="tag-mode">${MODE_LABEL[m]}</li>`).join('')}
              </ul>
              <h3 id="${t.id}-title">${esc(title)}</h3>
              <p>${esc(templateText(t, 'summary', lang))}</p>
              <p class="tmeta">${s.questions(t.questions)} · ${s.minutes(t.minutes)} · ${t.languages.map((l) => l.toUpperCase()).join(' + ')}${theme ? ` · ${s.theme}: <a href="${ROUTES.themes[lang]}#${theme.id.replace('lc_', '')}">${esc(theme.label)}</a>` : ''}</p>
              <div class="tdl-group">
                <a class="btn btn-primary tdl" href="/ankiety/pobierz/${t.file}" download aria-label="${esc(s.downloadAria(title, kb(t.bytes)))}">
                  ${DOWNLOAD_ICON}
                  ${s.download} <span class="size">${kb(t.bytes)}</span>
                </a>
              </div>
            </div>
          </article>`;
}

/**
 * @param {{ catalog: object, zipBytes: number, lang: 'pl'|'en'|'de' }} o
 * @returns {{ path: string, html: string }}
 */
export function renderTemplatesPage({ catalog, zipBytes, lang }) {
  const s = S[lang];
  const count = NUMBER_WORDS[lang][catalog.templates.length] || String(catalog.templates.length);
  const used = catalog.categories.filter((c) => catalog.templates.some((t) => t.category === c.id));

  const body = `
  <main id="main">
    <section class="hero hero-themes">
      <div class="container">
        <div>
          <span class="eyebrow">${s.eyebrow}</span>
          <h1>${s.h1}</h1>
          <p class="lead">${s.lead(count, s.ids.how, catalog.templates.length)}</p>
          <div class="hero-cta">
            <a class="btn btn-primary" href="/ankiety/pobierz/limecontrol-szablony-ankiet.zip" download>
              ${s.downloadAll(kb(zipBytes))}
              ${DOWNLOAD_ICON}
            </a>
            <a class="btn btn-ghost" href="${APP_URL}">${s.importInApp}</a>
          </div>
          <ul class="hero-meta">
            ${s.meta('6' + s.and + '7').map((m) => `<li>${m}</li>`).join('\n            ')}
          </ul>
        </div>
      </div>
    </section>

    <section id="${s.ids.gallery}" class="section-soft" aria-labelledby="gallery-h">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${s.galleryEyebrow}</span>
          <h2 id="gallery-h">${s.galleryH}</h2>
          <p>${s.galleryP}</p>
        </div>
        <div class="chips" role="group" aria-label="${s.filterLabel}">
          <button type="button" data-filter="" aria-pressed="true">${s.all}</button>
          ${used.map((c) => `<button type="button" data-filter="${c.id}" aria-pressed="false">${esc(categoryLabel(c, lang))}</button>`).join('\n          ')}
        </div>
        <div class="tgrid" id="template-grid">
${catalog.templates.map((t) => card(t, catalog, lang)).join('\n')}
        </div>
      </div>
    </section>

    <section id="${s.ids.inside}" aria-labelledby="inside-h">
      <div class="container split">
        <div>
          <span class="eyebrow">${s.insideEyebrow}</span>
          <h2 id="inside-h">${s.insideH}</h2>
          <p class="muted">${s.insideP}</p>
        </div>
        <ul class="checklist">
          ${s.insideList.map((li) => `<li><span>${li}</span></li>`).join('\n          ')}
        </ul>
      </div>
    </section>

    <section id="${s.ids.how}" class="section-soft" aria-labelledby="how-h">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${s.howEyebrow}</span>
          <h2 id="how-h">${s.howH}</h2>
        </div>
        <ol class="steps steps-3">
          ${s.how.map(([h, p]) => `<li>
            <h3>${h}</h3>
            <p>${p}</p>
          </li>`).join('\n          ')}
        </ol>
        <div class="callout" style="margin-top:32px">
          <p>${s.howNote}</p>
        </div>
      </div>
    </section>

    <section id="${s.ids.fieldwork}" aria-labelledby="fw-h">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${s.fwEyebrow}</span>
          <h2 id="fw-h">${s.fwH}</h2>
          <p>${s.fwP(ROUTES.themes[lang], ROUTES.plugins[lang])}</p>
        </div>
        <div class="grid grid-3">
          ${s.fwCards(ROUTES.plugins[lang]).map(([h, p]) => `<article class="card">
            <h3 style="margin-top:0">${h}</h3>
            <p>${p}</p>
          </article>`).join('\n          ')}
        </div>

        <h3 class="faq-title">${s.faqTitle}</h3>
        <div class="faq">
          ${s.faq.map(([q, a]) => `<details>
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
            <a class="btn btn-ghost" href="${ROUTES.themes[lang]}">${s.ctaThemes}</a>
          </div>
        </div>
      </div>
    </section>
  </main>`;

  const html = layout({
    lang,
    page: 'templates',
    title: s.title,
    description: s.description(catalog.templates.length),
    ogTitle: s.ogTitle,
    ogDescription: s.ogDescription(catalog.templates.length),
    ogImage: catalog.templates.some((t) => t.preview) ? `/ankiety/img/${catalog.templates.find((t) => t.preview).id}.jpg` : undefined,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${absolute(ROUTES.templates[lang])}#webpage`,
      url: absolute(ROUTES.templates[lang]),
      name: s.title,
      description: s.description(catalog.templates.length),
      inLanguage: lang,
      dateModified: PAGE_DATES.templates,
      isPartOf: { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'LimeControl', url: `${SITE_URL}/` },
      publisher: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'LimeControl', url: `${SITE_URL}/` },
      mainEntity: {
        '@type': 'ItemList',
        name: s.listName,
        numberOfItems: catalog.templates.length,
        itemListElement: catalog.templates.map((t, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'DigitalDocument',
            name: templateText(t, 'title', lang),
            description: templateText(t, 'summary', lang),
            inLanguage: t.languages,
            license: 'https://creativecommons.org/publicdomain/zero/1.0/',
            url: absolute(`${ROUTES.templates[lang]}#${t.id}`),
            encodingFormat: 'application/xml',
          },
        })),
      },
    },
    body,
    footerNote: s.footerNote(catalog.version),
    scripts: `
  <script>
    // Filtr kategorii: pokazuje tylko karty z wybranej kategorii
    (function () {
      var buttons = document.querySelectorAll('.chips button');
      var cards = document.querySelectorAll('#template-grid .tcard');
      buttons.forEach(function (b) {
        b.addEventListener('click', function () {
          var f = b.getAttribute('data-filter');
          buttons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          cards.forEach(function (c) { c.hidden = !!f && c.getAttribute('data-category') !== f; });
        });
      });
    })();
  </script>`,
  });
  return { path: outputPath('templates', lang), html };
}
