// Deutsche Texte zu Motiven, Vorlagen und Kategorien — nur für die Website (site/de/).
// Die Daten in limesurvey-themes/themes.json und survey-templates/ (auch vom App-Katalog genutzt)
// bleiben zweisprachig PL/EN; hier stehen die Übersetzungen, die die deutsche Seite braucht.
// Fehlt ein Eintrag für ein neues Motiv/eine neue Vorlage, bricht der Build mit einer Meldung ab.

export const THEMES_DE = {
  medical: {
    summary: 'Ruhiges Petrol, größere Schrift und klare Felder — für Patientenbefragungen, Praxen und klinische Forschung.',
    description: 'Ein Design für Umfragen im Gesundheitswesen: ruhige Palette aus Petrol und Blau, 18 px Grundschrift und große Auswahlfelder. Konform mit WCAG 2.2 AA.',
    useCases: ['Patientenzufriedenheit', 'Fragebogen vor dem Termin', 'Klinische Forschung (PROM)'],
  },
  professional: {
    summary: 'Marineblau, Serifen-Überschriften und ein zurückhaltendes Layout — für B2B-Forschung, HR und Evaluationen in Organisationen.',
    description: 'Ein Business-Design: marineblaue Palette, Serifen-Überschriften und knappe Eckenradien. Konform mit WCAG 2.2 AA.',
    useCases: ['Mitarbeiterbefragungen (eNPS)', 'B2B-Umfragen', 'Schulungsevaluation'],
  },
  social: {
    summary: 'Warmes Violett, weiche Formen und Pillen-Buttons — für Communitys, NGOs und Meinungsforschung.',
    description: 'Ein Community-Design: warmes Violett, große Eckenradien und eine freundliche Anmutung. Konform mit WCAG 2.2 AA.',
    useCases: ['Bürgerbeteiligung', 'Umfragen für NGOs und Ehrenamtliche', 'Community-Feedback'],
  },
  marketing: {
    summary: 'Kräftiges Magenta, fette Überschriften und kontrastreiche Handlungsaufrufe — für Marken-, Produkt- und NPS-Forschung.',
    description: 'Ein Marketing-Design: leuchtendes Magenta, starke Typografie und kontrastreiche Buttons. Konform mit WCAG 2.2 AA.',
    useCases: ['NPS und Kundenzufriedenheit', 'Produktkonzepttests', 'Markenforschung'],
  },
  eco: {
    summary: 'Waldgrün auf Papierhintergrund — für Umweltforschung, ESG, Landwirtschaft und Tourismus.',
    description: 'Ein Öko-Design: Waldgrün, ein warmer Papierhintergrund und natürliche Eckenradien. Konform mit WCAG 2.2 AA.',
    useCases: ['ESG- und CSR-Forschung', 'Umweltkonsultationen', 'Tourismus und Landwirtschaft'],
  },
  minimalist: {
    summary: 'Schwarz, Weiß und viel Raum — ohne Schatten und Dekoration. Neutral für jede Studie.',
    description: 'Ein minimalistisches Design: Schwarz und Weiß, feine Linien, keine Schatten, maximaler Kontrast. Konform mit WCAG 2.2 AA (Text AAA).',
    useCases: ['Akademische Forschung', 'Interne Umfragen', 'Formulare ohne Branding'],
  },
  cati: {
    summary: 'Ein Bildschirm für Telefoninterviewer: breites, kompaktes Layout, hervorgehobene Skripte, feste Navigationsleiste und Tastenkürzel (1–9, Strg+Enter).',
    description: 'Ein Design für Telefoninterviews (CATI): kompaktes Desktop-Layout, hervorgehobene Interviewer-Hinweise, feste Navigation und Tastenkürzel. Konform mit WCAG 2.2 AA.',
    useCases: ['CATI-Telefoninterviews', 'Callcenter und Helpdesk', 'Erfassung von Papierfragebögen'],
  },
  capi: {
    summary: 'Tablets und Smartphones im Feld: 20 px Text, 56 px Touch-Flächen, maximaler Kontrast bei Sonnenlicht und feste Zurück/Weiter-Buttons.',
    description: 'Ein Design für persönliche Interviews (CAPI) und Kiosk-Stationen: große Schrift, 56 px Touch-Flächen, hoher Kontrast und feste Navigation. Konform mit WCAG 2.2 AA.',
    useCases: ['CAPI-Feldinterviews', 'Umfragen auf Tablet und Kiosk', 'Forschung im Geschäft'],
  },
  editorial: {
    summary: 'Literata wie im Buch, warmes Papier und Tintenblau — für lange Fragebögen, die man in Ruhe lesen soll.',
    description: 'Ein Design zum Lesen: die Serifenschrift Literata (entworfen für E-Books) für Text und Überschriften, 18 px, großzügiger Zeilenabstand und ein warmer Hintergrund. Konform mit WCAG 2.2 AA.',
    useCases: ['Akademische und wissenschaftliche Forschung', 'Leser- und Verlagsumfragen', 'Lange Einwilligungen und Interviews'],
  },
  civic: {
    summary: 'Die polnische Brygada 1918 für Überschriften und gut lesbare Noto Sans mit Kyrillisch — für Behörden, Konsultationen und Kultureinrichtungen.',
    description: 'Ein Design für den öffentlichen Sektor: Überschriften in Brygada 1918 (zum 100. Jahrestag der polnischen Unabhängigkeit neu aufgelegt), Fließtext in Noto Sans mit Kyrillisch für ukrainische Umfragen, 18 px Text. Konform mit WCAG 2.2 AA.',
    useCases: ['Bürgerkonsultationen und Bürgerhaushalte', 'Behörden und Kommunen', 'Museen, Bibliotheken und Kulturzentren'],
  },
  product: {
    summary: 'Geist, Indigo und viel Licht — ein moderner App-Look für UX-Forschung, Betatests und Feedback zu digitalen Produkten.',
    description: 'Ein Produkt-Design: die geometrische Schrift Geist für Text und Überschriften, Indigo, weiche Schatten und Eckenradien im SaaS-Stil. Konform mit WCAG 2.2 AA.',
    useCases: ['UX-Forschung und Usability-Tests', 'Feedback zu Apps und Funktionen', 'Onboarding- und In-Product-Umfragen'],
  },
  studio: {
    summary: 'Ausdrucksstarke Bricolage Grotesque, eine schwarze Kopfzeile und ein Korallen-Akzent — für Agenturen, Events, Workshops und kreative Forschung.',
    description: 'Ein kreatives Design: markante Überschriften in Bricolage Grotesque, Fließtext in DM Sans, eine schwarze Kopfzeile und ein Korallen-Akzent. Konform mit WCAG 2.2 AA.',
    useCases: ['Evaluation von Events und Konferenzen', 'Workshops und Teilnehmeranmeldung', 'Kreative Forschung und Werbetests'],
  },
  logistics: {
    summary: 'Gelbe Kopfzeile, Schwarz und die schilderartige Barlow Condensed — für Kurierdienste, Transport, Lager und Außendienst.',
    description: 'Ein Logistik-Design: schmale Überschriften in Versalien (Barlow Condensed), Fließtext in Barlow, eine gelbe Kopfzeile, schwarze Buttons und große Felder für das Smartphone des Kuriers. Konform mit WCAG 2.2 AA.',
    useCases: ['Bewertung von Zustellung und Kurier', 'Paketreklamationen', 'Lager- und Fuhrparkaudits'],
  },
  finance: {
    summary: 'IBM Plex Sans, tiefes Grün und Ziffern mit fester Breite — für Banken, Versicherungen, Leasing und Finanzberatung.',
    description: 'Ein Finanz-Design: IBM Plex Sans mit tabellarischen Ziffern (Beträge stehen sauber untereinander), ein vertrauenswürdiges tiefes Grün und zurückhaltende Eckenradien. Konform mit WCAG 2.2 AA.',
    useCases: ['Kundenzufriedenheit in Banken', 'Schadenmeldungen und Versicherungsumfragen', 'Bewertung von Anträgen und Beratung'],
  },
  hospitality: {
    summary: 'Elegante Newsreader-Kursive, Bordeaux und Creme — für Hotels, Restaurants, Cafés und Gästefeedback.',
    description: 'Ein Design für das Gastgewerbe: Titel in Newsreader kursiv, Fließtext in Instrument Sans, Bordeaux auf cremefarbenem Hintergrund und weiche Eckenradien. Konform mit WCAG 2.2 AA.',
    useCases: ['Gästefeedback in Hotel und Restaurant', 'Buchungen und Event-Anmeldungen', 'Tourismus- und Freizeitforschung'],
  },
  midnight: {
    summary: 'Ein dunkles Design mit himmelblauem Akzent und Inter — für Abendveranstaltungen, Gaming, Tech und Umfragen bei Nacht.',
    description: 'Ein dunkles Design: marineblauer Hintergrund, heller Text, ein himmelblauer Akzent und ein gelber Fokusrahmen, native dunkle Formularelemente und die Schrift Inter. Der Kontrast wird genauso geprüft wie bei den hellen Designs — konform mit WCAG 2.2 AA.',
    useCases: ['Events, Konzerte und Festivals', 'Spiele und Gaming-Communitys', 'Umfragen in Apps mit Dark Mode'],
  },
  gaming: {
    summary: 'Ein dunkles Design mit Neon-Limette und der kantigen Chakra Petch — für Spielerinnen und Spieler, E-Sport, Spielestudios und Discord-Communitys.',
    description: 'Ein Design für Gaming: fast schwarzer Hintergrund mit violettem Stich, Neon-Limette, Überschriften in Chakra Petch in Großbuchstaben, Fließtext in Exo 2 und native dunkle Formularelemente. Der Kontrast wird genauso geprüft wie bei den hellen Designs — konform mit WCAG 2.2 AA.',
    useCases: ['Playtests und Feedback zum Spiel', 'Turniere und Team-Anmeldungen', 'Umfragen in Gaming-Communitys'],
  },
  school: {
    summary: 'Freundliche Fredoka, Schulblau und ein Akzent in Textmarker-Gelb — für Schulen, Kitas, Eltern sowie Schülerinnen und Schüler.',
    description: 'Ein Design für Schulen: runde Überschriften in Fredoka, gut lesbarer Fließtext in Nunito mit 18 px, ein blauer Kopfbereich mit gelbem Streifen und eine Auswahl im Textmarker-Stil. Konform mit WCAG 2.2 AA.',
    useCases: ['Evaluation von Unterricht und Lehrkräften', 'Umfragen für Eltern und Schüler', 'Anmeldungen für AGs und Ausflüge'],
  },
  beauty: {
    summary: 'Elegante Cormorant Garamond, Salbeigrün und Puderrosa — für Kosmetikstudios, Spas, Drogerien, Fitness und Wellness.',
    description: 'Ein Design für Gesundheit und Schönheit: Titel in Cormorant Garamond, Fließtext in Jost, Salbeigrün auf puderrosa Hintergrund, weiche Eckenradien und Pillen-Buttons. Konform mit WCAG 2.2 AA.',
    useCases: ['Feedback nach dem Besuch im Studio oder Spa', 'Kosmetik- und Pflegetests', 'Fitness- und Wellness-Umfragen'],
  },
  jewelry: {
    summary: 'Saphirblaue Kopfzeile, perlfarbener Hintergrund und eine feine Linie in Champagnergold, Titel in Marcellus — für Schmuckgeschäfte, Goldschmieden und Uhrenboutiquen.',
    description: 'Ein Design für Schmuckgeschäfte: saphirblaue Kopfzeile, perlfarbener Hintergrund, Titel in Marcellus mit goldener Linie und ruhiger Fließtext in Mulish. Antworten mit Bildern (z. B. Ringe zur Auswahl) erscheinen als gleich große Karten. Gestaltet nach WCAG 2.2 AA.',
    useCases: ['Auswahl von Modell, Edelmetall und Stein', 'Feedback nach Kauf und Abholung', 'Anfragen für Einzelanfertigungen'],
  },
  review: {
    summary: 'Neutraler Hintergrund wie im Fotostudio, breites Layout für ein großes Produktbild und deutliche Skalen von 1 bis 5 — für die Bewertung eines Produkts und seiner Teile.',
    description: 'Ein Design für Produktbewertungen: nahtloser grauer Hintergrund, der das Bild hervorhebt, die Schrift Schibsted Grotesk, ein azurblauer Akzent und große Skalen von 1 bis 5. Auf breiten Bildschirmen steht ein Bild aus dem Fragetext neben den Antworten. Auch auf das Plugin LimeControlImageRating abgestimmt. Gestaltet nach WCAG 2.2 AA.',
    useCases: ['Produktbewertung mit Bild', 'Bewertung einzelner Produktteile im Bild (mit Plugin)', 'Prototypen- und Verpackungstests'],
  },
  variants: {
    summary: 'Antworten mit Bildern als große A/B/C-Karten mit deutlicher Auswahl, eine korallenrote Kopfzeile und die plakative Unbounded — für die Wahl von Produktvarianten und Kampagnenmotiven.',
    description: 'Ein Design für die Wahl von Varianten in einer Marketingkampagne: Listen, Mehrfachauswahl und Rangfolgen mit Bildern in den Antworten werden zu einem Raster großer Karten mit Bildunterschrift; in Listen erhalten die Karten die Buchstaben A, B, C. Funktioniert auch mit den Fragendesigns „Image select“ und „Bootstrap buttons“. Titel in Unbounded, Fließtext in Onest. Gestaltet nach WCAG 2.2 AA.',
    useCases: ['Auswahl einer Produkt- oder Verpackungsvariante', 'Vergleich von Werbemotiven A/B/C', 'Rangfolge von Entwürfen vor der Kampagne'],
  },
};

export const TEMPLATES_DE = {
  'nps-klienta': {
    title: 'NPS — Kundenloyalität',
    summary: 'Klassische Net-Promoter-Score-Umfrage: Bewertung 0–10, eine zur Bewertung passende Nachfrage, ein berechnetes Segment (Promotor, Passiver, Kritiker) und die Einwilligung zur Kontaktaufnahme.',
  },
  'satysfakcja-klienta-csat': {
    title: 'Zufriedenheit mit dem Kundenservice (CSAT)',
    summary: 'Eine Umfrage nach dem Kontakt: CSAT 1–5, Kundenaufwand (CES), Lösung beim ersten Kontakt und eine Bewertung von vier Serviceaspekten.',
  },
  'zaangazowanie-pracownikow': {
    title: 'Mitarbeiterengagement und eNPS',
    summary: 'Eine Engagement-Umfrage: 17 Aussagen in drei Bereichen (die Arbeit, Führungskraft und Team, die Organisation), eNPS, zwei offene Fragen und optionale Demografie.',
  },
  'exit-interview': {
    title: 'Austrittsbefragung (Exit-Interview)',
    summary: 'Eine Umfrage für ausscheidende Mitarbeitende: Gründe für die Kündigung, was die Entscheidung hätte ändern können, eine Bewertung von sechs Arbeitsbereichen sowie Bereitschaft zu Weiterempfehlung und Rückkehr.',
  },
  'ewaluacja-szkolenia': {
    title: 'Schulungsevaluation',
    summary: 'Eine Umfrage nach der Schulung: Gesamtbewertung, Ziele, Trainer, Organisation, Weiterempfehlungsbereitschaft (NPS) und Vorschläge für künftige Themen.',
  },
  'ocena-wydarzenia': {
    title: 'Feedback zu Veranstaltung oder Konferenz',
    summary: 'Eine Umfrage für Teilnehmende einer Veranstaltung: Zufriedenheit, Erwartungen, eine Bewertung von sechs Elementen, wie sie von der Veranstaltung erfahren haben, und die Absicht, wiederzukommen.',
  },
  'ocena-zajec': {
    title: 'Lehrveranstaltungsevaluation',
    summary: 'Eine Evaluation durch Studierende: Organisation der Lehrveranstaltung, Lehrperson, Arbeitsaufwand und Anwesenheit sowie zwei offene Fragen.',
  },
  'satysfakcja-pacjenta': {
    title: 'Patientenzufriedenheit nach dem Besuch',
    summary: 'Eine Umfrage für Gesundheitseinrichtungen nach dem Besuch: Anmeldung und Wartezeit, Kommunikation mit der Ärztin oder dem Arzt, die Einrichtung, Gesamtbewertung und Weiterempfehlungsbereitschaft. Es werden keine Gesundheitsdaten erhoben.',
  },
  'sus-uzytecznosc': {
    title: 'SUS — System Usability Scale',
    summary: 'Der Standardfragebogen System Usability Scale (10 Aussagen, Skala 1–5). Der Wert 0–100 wird automatisch im Feld SUSSCORE berechnet.',
  },
  'test-koncepcji-produktu': {
    title: 'Produktkonzepttest',
    summary: 'Eine Studie zu einem neuen Konzept: Attraktivität, Einzigartigkeit, Relevanz, Kaufabsicht und vier Preisfragen nach der Van-Westendorp-Methode (PSM).',
  },
  'wywiad-cati': {
    title: 'CATI-Telefoninterview — Skript mit Kontaktergebnis',
    summary: 'Ein Gerüst für Telefoninterviews: Einleitungsskript, Kontaktergebnis (Interview, Rückruf, Verweigerung), Einwilligung, ein Frageblock, Demografie und Interviewernotizen. Mit Teilnehmerfeldern: Telefon, Kontaktstatus, Rückrufzeit, Notiz.',
  },
  'wywiad-capi': {
    title: 'CAPI-Interview — Feldstudie',
    summary: 'Ein Gerüst für Feldinterviews am Tablet: Interviewdaten (Interviewer, Sampling Point, Ort), Einwilligung, Screening, ein Frageblock mit Vorlagekarten und Ranking, Demografie und Beobachtungen nach dem Interview.',
  },
  'ocena-doreczenia-przesylki': {
    title: 'Feedback zur Paketzustellung',
    summary: 'Eine Umfrage nach der Zustellung (Link per SMS oder E-Mail): Zustellort und -termin, Zustand des Pakets, Statusbenachrichtigungen, Kontakt mit Zusteller oder Hotline, Kundenaufwand (CES), NPS und Nachfragen bei Problemen. Ein verstecktes Feld übernimmt die Sendungsnummer aus dem Link.',
  },
  'reklamacja-przesylki': {
    title: 'Paketreklamation mit Fotos',
    summary: 'Ein Reklamationsformular für Paketdienste: Sendungsnummer, Art des Problems (Beschädigung, fehlender Inhalt, Verlust, Verspätung, falsche Zustellung), Schadensprotokoll, Fotos von Paket und Inhalt direkt aus der Handykamera, Belege, gewünschte Lösung, Kontaktdaten und Datenschutzhinweis (DSGVO).',
  },
  'satysfakcja-po-zakupie': {
    title: 'Zufriedenheit nach dem Onlinekauf',
    summary: 'Eine Umfrage nach der Lieferung: Gerät und Schritte des Einkaufs (Suche, Produktseiten, Warenkorb, Zahlung, Versand), Übereinstimmung mit der Produktbeschreibung, CSAT, NPS, Wiederkaufabsicht und Nachfragen passend zur Bewertung.',
  },
  'porzucony-koszyk': {
    title: 'Abgebrochener Warenkorb — warum wurde nicht bestellt?',
    summary: 'Eine kurze Umfrage für Besucher, die nicht bestellt haben: Gründe (Versandkosten und -dauer, Zahlungsarten, Kundenkonto, Fehler, Vertrauen, Rückgabe), Nachfragen zu den gewählten Gründen, Kauf bei der Konkurrenz und die Erlaubnis zur Antwort per E-Mail.',
  },
  'ocena-zwrotu': {
    title: 'Feedback zur Retoure',
    summary: 'Eine Umfrage nach einer Rücksendung an einen Onlineshop: Rückgabegrund, Versandweg, Bewertung der einzelnen Schritte, Kosten, Dauer bis zur Erstattung, Umtausch statt Erstattung, Kundenaufwand (CES), CSAT und erneute Kaufabsicht.',
  },
  'ocena-doradztwa-finansowego': {
    title: 'Feedback zum Gespräch mit der Finanzberatung',
    summary: 'Eine Umfrage nach einem Beratungsgespräch (Kredit, Geldanlage, Altersvorsorge, Versicherung): Bedarfsanalyse, Verständlichkeit von Kosten und Risiken, Auswahl an Varianten, kein Abschlussdruck, Vertrauen in die Empfehlung, Entscheidung, CSAT und NPS.',
  },
  'wniosek-leasing-pozyczka': {
    title: 'Feedback zum Leasing- oder Kreditantrag',
    summary: 'Eine Umfrage nach der Antragsentscheidung: Produkt (Leasing, Kredit, Ratenkauf), Kundentyp und Antragsweg, Bewertung der Schritte (Formular, Unterlagen, Identifizierung, Vertrag), Entscheidungsdauer, Kostentransparenz (Effektivzins, Gebühren), Abbruchgründe, Betreuung, Kundenaufwand (CES) und NPS.',
  },
  'satysfakcja-klienta-finansowego': {
    title: 'Kundenzufriedenheit bei Finanzdienstleistungen',
    summary: 'Eine jährliche Beziehungsumfrage für Finanzdienstleister: genutzte Produkte, Gesamtbewertung, Vertrauen und Gebührentransparenz, Kundenbetreuung, Kontaktkanäle, Beschwerdebearbeitung, NPS, Pläne für weitere Produkte und Abwanderungsrisiko.',
  },
  'otwarcie-konta-bankowego': {
    title: 'Kontoeröffnung — Feedback zum Onboarding',
    summary: 'Eine Umfrage für Neukunden einer Bank: Kontoart und Eröffnungsweg (App, Website, Filiale), Identifizierungsverfahren, Dauer und Bewertung der Schritte, Probleme, die ersten Wochen (App, Karte, Zahlungen), Gründe für die Bankwahl, Kundenaufwand (CES) und NPS.',
  },
  'bankowosc-mobilna': {
    title: 'Feedback zur Mobile-Banking-App',
    summary: 'Eine Umfrage unter Nutzern der Banking-App: Plattform und Nutzungshäufigkeit, meistgenutzte Funktionen, Bewertung von Login, Überweisungen, Freigaben, Benachrichtigungen und Sicherheit, technische Probleme mit Beschreibung, fehlende Funktionen, bevorzugter Hilfekanal, CSAT und NPS.',
  },
  'obsluga-oddzial-infolinia': {
    title: 'Service in der Bankfiliale oder an der Hotline',
    summary: 'Eine Umfrage nach dem Kontakt mit der Bank mit getrennten Pfaden für Filiale und Hotline: Anliegen, Wartezeit, Termin, Sprachmenü und Identifizierung, Weiterleitungen, Fachwissen und Diskretion, Lösung beim ersten Kontakt (FCR), CSAT, Kundenaufwand (CES) und bevorzugter Kanal.',
  },
  'zgloszenie-szkody': {
    title: 'Schadenmeldung — Kfz oder Sachschaden, mit Fotos',
    summary: 'Ein Schadenmeldeformular fürs Smartphone: Schadenart (Kfz oder Sachschaden), Datum und Ort des Ereignisses, Verursacher, Polizei und Zeugen als bedingte Fragen, Fotos direkt aus der Handykamera (JPG, PNG, HEIC, PDF) mit Titel und Beschreibung, Kontaktdaten, Erklärung und Datenschutzhinweis (DSGVO).',
  },
  'ocena-likwidacji-szkody': {
    title: 'Feedback zur Schadenregulierung',
    summary: 'Eine Umfrage nach abgeschlossener Schadenregulierung: Schadenart und Meldeweg, Art der Besichtigung, Bewertung der einzelnen Schritte, Bearbeitungsdauer, Verständlichkeit von Entscheidung und Berechnung, Auszahlungsdauer, Widerspruch, Kundenaufwand (CES), CSAT, NPS und Verlängerungsabsicht.',
  },
};

export const CATEGORIES_DE = {
  'customer-satisfaction': 'Kundenzufriedenheit',
  hr: 'HR und Mitarbeitende',
  events: 'Veranstaltungen und Schulungen',
  education: 'Bildung',
  health: 'Gesundheit',
  logistics: 'Paketdienste und Logistik',
  ecommerce: 'E-Commerce',
  finance: 'Finanzdienstleistungen',
  banking: 'Banken',
  insurance: 'Versicherungen',
  research: 'Forschung und UX',
  fieldwork: 'CATI und CAPI',
};

/** Übersetzung eines Datensatzes: PL/EN aus den Quelldaten, DE aus den Tabellen oben. */
export function localized(record, field, lang, table, kind) {
  if (lang !== 'de') return record[field][lang];
  const value = table[record.id]?.[field];
  if (value === undefined) throw new Error(`site-src/pages/data.de.mjs: keine deutsche Übersetzung für ${kind} „${record.id}“ (${field})`);
  return value;
}

export function categoryLabel(category, lang) {
  if (lang !== 'de') return category.label[lang];
  const value = CATEGORIES_DE[category.id];
  if (!value) throw new Error(`site-src/pages/data.de.mjs: keine deutsche Bezeichnung für die Kategorie „${category.id}“`);
  return value;
}
