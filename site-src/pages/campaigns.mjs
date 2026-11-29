import { ROUTES, esc, layout, outputPath } from '../chrome.mjs';

export const campaignsVersion = '0.2.0';
const repository = 'https://github.com/lukasz5/limecontrol-campaigns';
export const campaignsInstaller = `${repository}/releases/download/v${campaignsVersion}/LimeControlCampaigns-${campaignsVersion}.zip`;
const release = `${repository}/releases/tag/v${campaignsVersion}`;

const copy = {
  pl: {
    folder: 'elektroodpady', report: 'raport', archive: 'pakiet-elektroodpady.zip',
    title: 'LimeControl Campaigns – ankiety, działania i koszty kampanii społecznej',
    description: 'Pobierz wtyczkę LimeControl Campaigns do LimeSurvey i zobacz przykładowy raport gminy. Porównaj trzy etapy kampanii, korzystanie z usługi, działania i wydatki.',
    audience: 'Dla gmin i organizacji pozarządowych',
    heading: 'Zestaw wyniki ankiet z działaniami i kosztami kampanii',
    lead: 'Zaplanuj kampanię w LimeSurvey, zanim powstanie pierwsza ankieta. W trakcie kampanii i po jej zakończeniu sprawdzisz w jednym raporcie, co wiedzą mieszkańcy, jak korzystają z usługi i ile kosztowały działania.',
    download: 'Pobierz wtyczkę', seeReport: 'Zobacz raport z trzech etapów', release: 'Opis wydania na GitHubie',
    workflow: 'Od pierwszego zadania do oceny kampanii',
    scope: 'Wtyczkę zainstalujesz z pliku ZIP w menedżerze wtyczek LimeSurvey. Wersję sprawdzono w Community Edition 6.17.19 i 7.11.0.',
    steps: [
      ['Zaplanuj działania', 'Załóż kampanię, wpisz wydarzenia do kalendarza, przydziel zadania i określ terminy. Przy każdym działaniu zapisz koszt planowany, a po rozliczeniu rzeczywisty.'],
      ['Podłącz pomiary', 'Do etapów ex ante, mid-term i ex post podłącz odrębne ankiety. Zdefiniuj wspólny wskaźnik i wczytaj tygodniowy rejestr CSV. Przed zapisem zobaczysz nowe i poprawione wpisy.'],
      ['Podejmij decyzję', 'Porównaj kolejne wyniki z pomiarem początkowym. Sprawdź działania, wydatki i nierozliczone pozycje. Zapisz wniosek, wydrukuj raport lub pobierz zbiorcze wyniki w CSV.'],
    ],
    preview: 'Raport z trzech etapów kampanii', openPdf: 'Otwórz PDF',
    alt: 'Raport gminy z trzema pomiarami znajomości punktu zbiórki, liczbą przyjęć i kosztami działań.',
    example: 'Przykład na danych fikcyjnych', caseTitle: 'Gminna zbiórka elektroodpadów',
    caseIntro: 'Gmina chce sprawdzić, czy mieszkańcy potrafią podać adres i godziny otwarcia punktu oraz czy częściej oddają tam zużyty sprzęt.',
    metric: 'Wskaźnik', stages: ['Przed kampanią', 'W trakcie', 'Po kampanii'],
    knowledge: 'Znają adres i godziny', footfall: 'Przyjęcia na dzień otwarcia', activities: 'Pozycje w planerze', planned: 'Koszt planowany (EUR)', actual: 'Koszt rzeczywisty (EUR)', pending: 'Do rozliczenia',
    decision: 'Po kampanii adres i godziny znało o 13 punktów procentowych więcej badanych, a na dzień otwarcia przypadało o 0,60 przyjęcia więcej niż na początku. Przed kolejną akcją warto sprawdzić, czy wzrost utrzymuje się w kolejnych tygodniach.',
    interpretation: 'W każdej fali uwzględniono 100 ukończonych ankiet spełniających kryteria. W rejestrze przyjęcia podzielono przez liczbę dni otwarcia. Różnice między etapami mogą zależeć także od sezonu i innych zbiórek.',
    kit: 'Pakiet ćwiczeniowy', kitLead: 'Dwie ankiety i tygodniowy rejestr do przećwiczenia pomiaru przed kampanią i po niej.',
    kitFiles: ['Jednostronicowy raport PDF', 'Dwie anonimowe ankiety do importu w LimeSurvey (.lss)', 'Pusty rejestr CSV i przykład z dziewięciu tygodni', 'Instrukcja obliczania wskaźników'],
    zip: 'Pobierz pakiet (ZIP)', zipMeta: '6 plików w języku polskim',
    pilot: 'Zgłoszenie do pilotażu', intro: 'Pilotaż obejmuje jedną kampanię gminy lub NGO. Po zgłoszeniu omówimy cel, dostępne dane i termin raportu. Zakres prac i cenę uzgodnimy przed rozpoczęciem.',
    formHelp: 'W opisie wystarczą cel kampanii i decyzja, w której ma pomóc raport. Podaj wyłącznie informacje o projekcie.',
    type: 'Rodzaj organizacji', choose: 'Wybierz rodzaj', municipal: 'Gmina lub jednostka gminna', ngo: 'Organizacja pozarządowa',
    organisation: 'Nazwa organizacji', email: 'Kontaktowy adres e-mail', goal: 'Co chcecie osiągnąć lub sprawdzić?',
    submit: 'Wyślij zgłoszenie', privacy: 'Dane wykorzystamy do obsługi zgłoszenia i kontaktu w sprawie pilotażu.', privacyLink: 'Prywatność zgłoszeń',
  },
  en: {
    folder: 'e-waste', report: 'report', archive: 'e-waste-pilot-kit.zip',
    title: 'LimeControl Campaigns – surveys, activities and community campaign costs',
    description: 'Download LimeControl Campaigns for LimeSurvey and explore a municipal sample report. Compare three stages of a campaign, service use, activities and spending.',
    audience: 'For municipalities and NGOs',
    heading: 'Put survey results alongside campaign activities and costs',
    lead: 'Start planning in LimeSurvey before you have a survey. During and after the campaign, use one report to see what residents know, how often they use the service and what the activities cost.',
    download: 'Download the plugin', seeReport: 'View the three-stage report', release: 'Release on GitHub',
    workflow: 'From the first task to campaign evaluation',
    scope: 'Install the ZIP using the LimeSurvey plugin manager. This release was tested on Community Edition 6.17.19 and 7.11.0.',
    steps: [
      ['Plan the work', 'Create a campaign, schedule events and assign tasks and deadlines. Record the planned cost of each activity and add the actual amount when it is known.'],
      ['Connect the measurements', 'Link separate surveys for the ex ante, mid-term and ex post stages. Define one indicator for all three and import weekly service records from CSV. Preview new and corrected rows before saving.'],
      ['Decide what to do next', 'Compare each result with the baseline. Review activities, spending and costs still to be confirmed. Record your decision, print the report or export the aggregate figures to CSV.'],
    ],
    preview: 'Three-stage campaign report', openPdf: 'Open PDF',
    alt: 'Municipal report showing three measurements of residents’ knowledge, e-waste drop-offs and activity costs.',
    example: 'Example with fictional data', caseTitle: 'A municipal e-waste collection campaign',
    caseIntro: 'The municipality wants to know whether residents can identify the collection point’s address and opening hours and whether they drop off equipment more often.',
    metric: 'Measure', stages: ['Before', 'During', 'After'],
    knowledge: 'Knew the address and hours', footfall: 'Drop-offs per day open', activities: 'Planner entries', planned: 'Planned cost (EUR)', actual: 'Actual cost (EUR)', pending: 'Pending',
    decision: 'By the final stage, knowledge of the address and hours was 13 percentage points higher, and the site recorded 0.60 more drop-offs per day open than at baseline. Check whether the increase lasts in the following weeks before planning the next campaign.',
    interpretation: 'Each wave includes 100 eligible, completed surveys. The service rate divides recorded drop-offs by days open. Seasonal patterns and other collections may also explain some of the change.',
    kit: 'Practice kit', kitLead: 'Use two surveys and a weekly log to practise measuring service use before and after a campaign.',
    kitFiles: ['One-page PDF report', 'Two anonymous surveys to import into LimeSurvey (.lss)', 'Blank CSV log and nine weeks of sample entries', 'Guide to calculating the measures'],
    zip: 'Download the kit (ZIP)', zipMeta: '6 files in English',
    pilot: 'Apply for the pilot', intro: 'The pilot covers one campaign run by a municipality or NGO. We will discuss your goal, available data and reporting date. We will agree on the scope and fee with you before starting.',
    formHelp: 'Tell us the campaign goal and the decision the report should inform. Share only information about the project.',
    type: 'Organisation type', choose: 'Select a type', municipal: 'Municipality or municipal agency', ngo: 'Non-governmental organisation',
    organisation: 'Organisation name', email: 'Contact email address', goal: 'What do you want to achieve or find out?',
    submit: 'Submit application', privacy: 'We will use these details to handle your application and contact you about the pilot.', privacyLink: 'Application privacy details',
  },
  de: {
    folder: 'elektroaltgeraete', report: 'bericht', archive: 'pilotpaket-elektroaltgeraete.zip',
    title: 'LimeControl Campaigns – Befragungen, Maßnahmen und Kampagnenkosten',
    description: 'Laden Sie LimeControl Campaigns für LimeSurvey herunter. Ein kommunaler Beispielbericht zeigt Befragungsergebnisse, Nutzung, Maßnahmen und Kosten in drei Phasen.',
    audience: 'Für Kommunen und NGOs',
    heading: 'Befragungen, Maßnahmen und Kosten gemeinsam auswerten',
    lead: 'Planen Sie Ihre Kampagne in LimeSurvey schon vor der ersten Befragung. Während und nach der Kampagne zeigt ein Bericht, was die Menschen vor Ort wissen, wie oft sie das Angebot nutzen und was die Maßnahmen kosten.',
    download: 'Plugin herunterladen', seeReport: 'Bericht mit drei Phasen ansehen', release: 'Version auf GitHub',
    workflow: 'Von der ersten Aufgabe bis zur Auswertung',
    scope: 'Installieren Sie die ZIP-Datei über die Plugin-Verwaltung in LimeSurvey. Diese Version wurde mit der Community Edition 6.17.19 und 7.11.0 getestet.',
    steps: [
      ['Maßnahmen planen', 'Legen Sie eine Kampagne an, tragen Sie Termine ein und weisen Sie Aufgaben und Fristen zu. Erfassen Sie für jede Maßnahme die geplanten Kosten und später die tatsächlichen Ausgaben.'],
      ['Messungen verknüpfen', 'Verknüpfen Sie für Ex-ante-, Zwischen- und Ex-post-Erhebung jeweils eine eigene Umfrage. Legen Sie eine gemeinsame Kennzahl fest und importieren Sie die Wochenwerte als CSV. Neue und korrigierte Einträge sind vor dem Speichern sichtbar.'],
      ['Die nächsten Schritte festlegen', 'Vergleichen Sie die Messwerte mit dem Ausgangswert. Prüfen Sie Maßnahmen, Ausgaben und offene Abrechnungen. Halten Sie Ihre Entscheidung fest, drucken Sie den Bericht oder exportieren Sie die Kennzahlen als CSV.'],
    ],
    preview: 'Kampagnenbericht mit drei Phasen', openPdf: 'PDF öffnen',
    alt: 'Kommunaler Bericht mit drei Erhebungen zur Bekanntheit der Sammelstelle, zur Zahl der Abgaben und zu den Kosten.',
    example: 'Beispiel mit fiktiven Daten', caseTitle: 'Eine Kommune sammelt Elektroaltgeräte',
    caseIntro: 'Die Kommune möchte wissen, ob die Befragten Adresse und Öffnungszeiten der Sammelstelle kennen und ob dort häufiger Altgeräte abgegeben werden.',
    metric: 'Kennzahl', stages: ['Vorher', 'Im Verlauf', 'Nachher'],
    knowledge: 'Adresse und Öffnungszeiten bekannt', footfall: 'Abgaben je Öffnungstag', activities: 'Einträge im Planer', planned: 'Geplante Kosten (EUR)', actual: 'Istkosten (EUR)', pending: 'Noch offen',
    decision: 'Am Ende lag der Anteil der Befragten, die Adresse und Öffnungszeiten kannten, um 13 Prozentpunkte höher als zu Beginn. Pro Öffnungstag gab es 0,60 Abgaben mehr. Für die nächste Kampagne lohnt es sich zu prüfen, ob dieser Anstieg in den Folgewochen anhält.',
    interpretation: 'Jede Erhebung umfasst 100 abgeschlossene Befragungen von Personen, die die Auswahlkriterien erfüllten. Für die Nutzungsrate wurden die Abgaben durch die Zahl der Öffnungstage geteilt. Auch Jahreszeit und andere Sammelaktionen können die Veränderung erklären.',
    kit: 'Übungspaket', kitLead: 'Mit zwei Umfragen und einem Wochenprotokoll können Sie die Auswertung vor und nach einer Kampagne selbst erproben.',
    kitFiles: ['Einseitiger Bericht als PDF', 'Zwei anonyme Umfragen für den Import in LimeSurvey (.lss)', 'Leere CSV-Vorlage und Beispieldaten für neun Wochen', 'Anleitung zur Berechnung der Kennzahlen'],
    zip: 'Paket herunterladen (ZIP)', zipMeta: '6 Dateien auf Deutsch',
    pilot: 'Zum Pilotprojekt anmelden', intro: 'Das Pilotprojekt umfasst eine Kampagne Ihrer Kommune oder NGO. Nach der Anmeldung besprechen wir Ihr Ziel, die verfügbaren Daten und den Termin für den Bericht. Umfang und Preis vereinbaren wir vor Beginn.',
    formHelp: 'Beschreiben Sie das Ziel der Kampagne und die Entscheidung, für die Sie den Bericht brauchen. Geben Sie nur Informationen zum Projekt an.',
    type: 'Art der Organisation', choose: 'Bitte auswählen', municipal: 'Kommune oder kommunale Einrichtung', ngo: 'Nichtregierungsorganisation',
    organisation: 'Name der Organisation', email: 'E-Mail-Adresse für Rückfragen', goal: 'Was möchten Sie erreichen oder herausfinden?',
    submit: 'Anmeldung absenden', privacy: 'Wir verwenden diese Angaben, um Ihre Anmeldung zu bearbeiten und Sie zum Pilotprojekt zu kontaktieren.', privacyLink: 'Datenschutz bei der Anmeldung',
  },
};

export function renderCampaigns(lang) {
  const t = copy[lang];
  const examples = ROUTES.campaigns[lang] + t.folder + '/';
  const sample = `${examples}${t.report}-${campaignsVersion}`;
  const number = new Intl.NumberFormat(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const percent = new Intl.NumberFormat(lang, { style: 'percent' });
  const rows = [
    [t.knowledge, [0.42, 0.5, 0.55].map(n => percent.format(n))],
    [t.footfall, [24 / 12, 7 / 3, 39 / 15].map(n => number.format(n)), ['24 / 12', '7 / 3', '39 / 15']],
    [t.activities, ['1', '1', '2']],
    [t.planned, [40, 20.5, 120].map(n => number.format(n))],
    [t.actual, [t.pending, number.format(0), number.format(109)]],
  ];
  const body = `<main class="campaigns" id="main">
    <header class="campaigns-intro"><div class="container campaigns-cover">
      <div class="campaigns-introduction">
        <p class="campaigns-kicker">LimeControl Campaigns · ${esc(t.audience)}</p>
        <h1>${esc(t.heading)}</h1>
        <p class="campaigns-lead">${esc(t.lead)}</p>
        <div class="campaigns-actions">
          <a href="${campaignsInstaller}" class="btn btn-primary">${esc(t.download)} ${campaignsVersion} (ZIP)</a>
          <a href="#report" class="campaigns-inline">${esc(t.seeReport)}</a>
        </div>
      </div>
      <figure class="campaigns-paper">
        <a href="${sample}.pdf" hreflang="${lang}" type="application/pdf">
          <div class="campaigns-sheet"><img src="${sample}.webp" alt="${esc(t.alt)}" width="595" height="842" fetchpriority="high"></div>
          <div class="campaigns-paper-caption"><strong>${esc(t.preview)}</strong><span>${esc(t.openPdf)}</span></div>
        </a>
      </figure>
    </div></header>
    <section id="plugin" class="campaigns-section campaigns-workflow" aria-labelledby="workflow-title"><div class="container">
      <h2 id="workflow-title">${esc(t.workflow)}</h2>
      <p>${esc(t.scope)} <a href="${release}">${esc(t.release)}</a></p>
      <ul class="campaigns-steps">${t.steps.map(([heading, detail]) => `<li><h3>${esc(heading)}</h3><p>${esc(detail)}</p></li>`).join('')}</ul>
    </div></section>
    <section id="report" class="campaigns-section" aria-labelledby="case-title"><div class="container campaigns-example">
      <div class="campaigns-outcomes">
        <p class="campaigns-kicker">${esc(t.example)}</p>
        <h2 id="case-title">${esc(t.caseTitle)}</h2>
        <p>${esc(t.caseIntro)}</p>
        <table class="table campaigns-results" aria-labelledby="case-title">
          <thead><tr><th scope="col">${esc(t.metric)}</th>${t.stages.map((stage, i) => `<th scope="col">${esc(stage)}<small>${['Ex ante', 'Mid-term', 'Ex post'][i]}</small></th>`).join('')}</tr></thead>
          <tbody>${rows.map(([name, values, detail]) => `<tr><th scope="row">${esc(name)}</th>${values.map((value, i) => `<td>${esc(value)}${detail ? `<small>${esc(detail[i])}</small>` : ''}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
        <p>${esc(t.decision)}</p><p class="campaigns-note">${esc(t.interpretation)}</p>
        <p><a href="${sample}.pdf" type="application/pdf" hreflang="${lang}">${esc(t.openPdf)} · ${esc(t.preview)}</a></p>
      </div>
      <aside id="pakiet" class="campaigns-kit" aria-labelledby="kit-title">
        <h2 id="kit-title">${esc(t.kit)}</h2>
        <p>${esc(t.kitLead)}</p>
        <ul>${t.kitFiles.map(item => `<li>${esc(item)}</li>`).join('')}</ul>
        <a class="btn btn-ghost" href="${examples}${t.archive}" download>${esc(t.zip)}</a>
        <small>${esc(t.zipMeta)}</small>
        <p><a href="#pilot">${esc(t.pilot)}</a></p>
      </aside>
    </div></section>
    <section id="pilot" class="campaigns-section campaigns-pilot" aria-labelledby="pilot-title"><div class="container campaigns-application">
      <div class="campaigns-brief"><h2 id="pilot-title">${esc(t.pilot)}</h2><p>${esc(t.intro)}</p></div>
      <form action="/api/campaigns/pilot" method="post" class="campaigns-form" aria-labelledby="pilot-title">
        <input type="hidden" name="lang" value="${lang}">
        <div hidden><input aria-label="Website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
        <div class="campaigns-field"><label for="campaign-kind">${esc(t.type)}</label>
          <select class="select" id="campaign-kind" name="organisationType" required>
            <option value="">${esc(t.choose)}</option><option value="gmina">${esc(t.municipal)}</option><option value="ngo">${esc(t.ngo)}</option>
          </select>
        </div>
        <div class="campaigns-field"><label for="campaign-org">${esc(t.organisation)}</label><input class="input" id="campaign-org" name="organisation" type="text" minlength="2" maxlength="160" autocomplete="organization" required></div>
        <div class="campaigns-field"><label for="campaign-email">${esc(t.email)}</label><input class="input" id="campaign-email" name="email" type="email" maxlength="254" autocomplete="email" required></div>
        <div class="campaigns-field"><label for="campaign-goal">${esc(t.goal)}</label><p class="campaigns-hint" id="campaign-hint">${esc(t.formHelp)}</p>
          <textarea class="textarea" id="campaign-goal" name="description" minlength="10" maxlength="2000" rows="4" aria-describedby="campaign-hint" required></textarea>
        </div>
        <p class="campaigns-privacy">${esc(t.privacy)} <a href="${ROUTES.privacy[lang]}#campaigns">${esc(t.privacyLink)}</a></p>
        <button type="submit" class="btn btn-primary">${esc(t.submit)}</button>
      </form>
    </div></section>
  </main>`;
  return {
    path: outputPath('campaigns', lang),
    html: layout({ lang, page: 'campaigns', title: t.title, description: t.description, body,
      extraHead: '<link rel="stylesheet" href="/assets/campaigns.css?v=3" />' }),
  };
}
