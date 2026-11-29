import { ROUTES, esc, layout, outputPath } from '../chrome.mjs';
import { renderCampaignEditions } from './campaign-editions.mjs';

export const campaignsVersion = '0.3.0';
const repository = 'https://github.com/lukasz5/limecontrol-campaigns';
export const campaignsInstaller = `${repository}/releases/download/v${campaignsVersion}/LimeControlCampaigns-${campaignsVersion}.zip`;
const release = `${repository}/releases/tag/v${campaignsVersion}`;

const copy = {
  pl: {
    folder: 'elektroodpady', report: 'raport', register2027: 'rejestr-2027.csv', archive: 'elektroodpady-cwiczenie.zip',
    title: 'LimeControl Campaigns – ankiety, działania i koszty kampanii społecznej',
    description: 'Pobierz LimeControl Campaigns 0.3.0 do LimeSurvey. Na przykładzie zbiórki elektroodpadów zobacz, jak powtórzyć plan kampanii i porównać wyniki oraz koszty dwóch edycji.',
    audience: 'Dla gmin i organizacji pozarządowych',
    heading: 'Zaplanuj kampanię społeczną i sprawdź, co się zmieniło',
    lead: 'Wtyczka dodaje do LimeSurvey kalendarz, zadania i budżet. Kampanię zaczniesz bez ankiety. Gdy powtórzysz akcję, możesz wykorzystać jej plan ponownie i porównać wyniki ankiet, liczbę wizyt oraz koszty obu edycji.',
    download: 'Pobierz wtyczkę', seeEditions: 'Zobacz, jak powtórzyć kampanię', release: 'Opis wydania na GitHubie',
    workflow: 'Co ułatwia wtyczka w codziennej pracy?',
    useCase: 'Fundacja prowadząca bezpłatne porady może sprawdzić, czy po akcji informacyjnej więcej badanych zna godziny dyżurów i ile konsultacji przypada na dzień otwarcia.',
    scope: 'Wtyczkę zainstalujesz z pliku ZIP w menedżerze wtyczek LimeSurvey. Wersję sprawdzono w Community Edition 6.17.19 i 7.11.0.',
    steps: [
      ['Sprawdź, kto za co odpowiada i na kiedy', 'Załóż kampanię, wpisz wydarzenia do kalendarza, przydziel zadania i określ terminy. Przy każdym działaniu zapisz koszt planowany, a po rozliczeniu rzeczywisty.'],
      ['Sprawdź, jak zmienia się korzystanie z usługi', 'Do etapów ex ante, mid-term i ex post podłącz odrębne ankiety. Zdefiniuj wspólny wskaźnik i wczytaj tygodniowy rejestr CSV. Przed zapisem zobaczysz nowe i poprawione wpisy.'],
      ['Rozlicz koszty i zdecyduj, co powtórzyć', 'Porównaj kolejne wyniki z pomiarem początkowym. Sprawdź działania, wydatki i nierozliczone pozycje. Zapisz wniosek, wydrukuj raport lub pobierz zbiorcze wyniki w CSV.'],
    ],
    editionPreview: 'Zbiórka elektroodpadów 2026 i 2027', preview: 'Raport z trzech etapów kampanii 2026', openPdf: 'Otwórz PDF',
    alt: 'Porównanie zbiórek z 2026 i 2027 roku. Adres i godziny punktu znało odpowiednio 55% i 60% badanych.',
    example: 'Przykład na danych fikcyjnych', caseTitle: 'Trzy etapy zbiórki w 2026 roku',
    caseIntro: 'Gmina chce sprawdzić, czy mieszkańcy potrafią podać adres i godziny otwarcia punktu oraz czy częściej oddają tam zużyty sprzęt.',
    metric: 'Wskaźnik', stages: ['Przed kampanią', 'W trakcie', 'Po kampanii'],
    knowledge: 'Znają adres i godziny', footfall: 'Przyjęcia na dzień otwarcia', activities: 'Pozycje w planerze', planned: 'Koszt planowany (EUR)', actual: 'Koszt rzeczywisty (EUR)', pending: 'Do rozliczenia',
    decision: 'Po kampanii adres i godziny znało o 13 punktów procentowych więcej badanych, a na dzień otwarcia przypadało o 0,60 przyjęcia więcej niż na początku. Przed kolejną akcją warto sprawdzić, czy wzrost utrzymuje się w kolejnych tygodniach.',
    interpretation: 'W każdej fali uwzględniono 100 ukończonych ankiet spełniających kryteria. W rejestrze przyjęcia podzielono przez liczbę dni otwarcia. Różnice między etapami mogą zależeć także od sezonu i innych zbiórek.',
    kit: 'Pakiet ćwiczeniowy', kitLead: 'Dwie ankiety i tygodniowy rejestr do przećwiczenia pomiaru przed kampanią i po niej.',
    kitFiles: ['Jednostronicowy raport PDF', 'Dwie anonimowe ankiety do importu w LimeSurvey (.lss)', 'Pusty rejestr CSV i przykład z dziewięciu tygodni', 'Instrukcja obliczania wskaźników'],
    zip: 'Pobierz pakiet (ZIP)', zipMeta: '6 plików w języku polskim',
    start: 'Jak zacząć?', startHeading: 'Utwórz pierwszą kampanię',
    first: 'W menedżerze wtyczek LimeSurvey wgraj ZIP i aktywuj LimeControl Campaigns. Następnie otwórz planer z menu administracyjnego i wpisz cel kampanii. Możesz od razu dodać wydarzenie, termin i planowany koszt.', practice: 'Chcesz najpierw wypróbować pomiar? Rozpakuj pakiet ćwiczeniowy. Dołączona instrukcja pokazuje, jak zaimportować ankiety i użyć przykładowego rejestru CSV.', kitDownload: 'Pobierz pakiet ćwiczeniowy',
  },
  en: {
    folder: 'e-waste', report: 'report', register2027: 'log-2027.csv', archive: 'e-waste-practice-kit.zip',
    title: 'LimeControl Campaigns – surveys, activities and community campaign costs',
    description: 'Download LimeControl Campaigns 0.3.0 for LimeSurvey. Follow a municipal e-waste example to reuse a campaign plan and compare results and costs across two editions.',
    audience: 'For municipalities and NGOs',
    heading: 'Plan a community campaign and see what changed',
    lead: 'The plugin adds a calendar, tasks and a budget to LimeSurvey. Start your campaign before you have a survey. When you run the campaign again, reuse the plan and compare survey results, visits to your service and costs across editions.',
    download: 'Download the plugin', seeEditions: 'See how to repeat a campaign', release: 'Release on GitHub',
    workflow: 'How does the plugin help with day-to-day work?',
    useCase: 'A charity offering free advice can check whether more respondents know its opening hours after a publicity campaign and how many consultations it delivers per day open.',
    scope: 'Install the ZIP using the LimeSurvey plugin manager. This release was tested on Community Edition 6.17.19 and 7.11.0.',
    steps: [
      ['See who is responsible and what is due', 'Create a campaign, schedule events and assign tasks and deadlines. Record the planned cost of each activity and add the actual amount when it is known.'],
      ['Track changes in service use', 'Link separate surveys for the ex ante, mid-term and ex post stages. Define one indicator for all three and import weekly service records from CSV. Preview new and corrected rows before saving.'],
      ['Review costs and decide what to repeat', 'Compare each result with the baseline. Review activities, spending and costs still to be confirmed. Record your decision, print the report or export the aggregate figures to CSV.'],
    ],
    editionPreview: 'E-waste collections in 2026 and 2027', preview: 'Three-stage report for the 2026 campaign', openPdf: 'Open PDF',
    alt: 'Comparison of the 2026 and 2027 collections. The share of respondents who knew the address and hours rose from 55% to 60%.',
    example: 'Example with fictional data', caseTitle: 'The three stages of the 2026 collection',
    caseIntro: 'The municipality wants to know whether residents can identify the collection point’s address and opening hours and whether they drop off equipment more often.',
    metric: 'Measure', stages: ['Before', 'During', 'After'],
    knowledge: 'Knew the address and hours', footfall: 'Drop-offs per day open', activities: 'Planner entries', planned: 'Planned cost (EUR)', actual: 'Actual cost (EUR)', pending: 'Pending',
    decision: 'By the final stage, knowledge of the address and hours was 13 percentage points higher, and the site recorded 0.60 more drop-offs per day open than at baseline. Check whether the increase lasts in the following weeks before planning the next campaign.',
    interpretation: 'Each wave includes 100 eligible, completed surveys. The service rate divides recorded drop-offs by days open. Seasonal patterns and other collections may also explain some of the change.',
    kit: 'Practice kit', kitLead: 'Use two surveys and a weekly log to practise measuring service use before and after a campaign.',
    kitFiles: ['One-page PDF report', 'Two anonymous surveys to import into LimeSurvey (.lss)', 'Blank CSV log and nine weeks of sample entries', 'Guide to calculating the measures'],
    zip: 'Download the kit (ZIP)', zipMeta: '6 files in English',
    start: 'Getting started', startHeading: 'Create your first campaign',
    first: 'Upload the ZIP through the LimeSurvey plugin manager and activate LimeControl Campaigns. Open the planner from the administration menu and enter your campaign goal. You can add an event, a deadline and a planned cost straight away.', practice: 'To try out the measurements first, unzip the practice kit. Its guide explains how to import the surveys and use the sample CSV log.', kitDownload: 'Download the practice kit',
  },
  de: {
    folder: 'elektroaltgeraete', report: 'bericht', register2027: 'register-2027.csv', archive: 'uebungspaket-elektroaltgeraete.zip',
    title: 'LimeControl Campaigns – Befragungen, Maßnahmen und Kampagnenkosten',
    description: 'Laden Sie LimeControl Campaigns 0.3.0 für LimeSurvey herunter. Eine kommunale Altgerätesammlung zeigt, wie Sie einen Plan übernehmen und die Ergebnisse zweier Kampagnenrunden vergleichen.',
    audience: 'Für Kommunen und NGOs',
    heading: 'Eine Kampagne planen und sehen, was sich verändert',
    lead: 'Das Plugin ergänzt LimeSurvey um Kalender, Aufgaben und Budget. Sie können schon vor der ersten Befragung mit der Planung beginnen. Wenn Sie die Kampagne wiederholen, können Sie den Plan übernehmen und Befragungsergebnisse, Besuche und Kosten beider Runden vergleichen.',
    download: 'Plugin herunterladen', seeEditions: 'Zwei Kampagnenrunden im Vergleich', release: 'Version auf GitHub',
    workflow: 'Wie hilft das Plugin im Arbeitsalltag?',
    useCase: 'Ein Verein mit kostenloser Beratung kann prüfen, ob nach einer Informationskampagne mehr Befragte die Sprechzeiten kennen und wie viele Beratungen pro Öffnungstag stattfinden.',
    scope: 'Installieren Sie die ZIP-Datei über die Plugin-Verwaltung in LimeSurvey. Diese Version wurde mit der Community Edition 6.17.19 und 7.11.0 getestet.',
    steps: [
      ['Zuständigkeiten und Fristen überblicken', 'Legen Sie eine Kampagne an, tragen Sie Termine ein und weisen Sie Aufgaben und Fristen zu. Erfassen Sie für jede Maßnahme die geplanten Kosten und später die tatsächlichen Ausgaben.'],
      ['Sehen, wie sich die Nutzung verändert', 'Verknüpfen Sie für Ex-ante-, Zwischen- und Ex-post-Erhebung jeweils eine eigene Umfrage. Legen Sie eine gemeinsame Kennzahl fest und importieren Sie die Wochenwerte als CSV. Neue und korrigierte Einträge sind vor dem Speichern sichtbar.'],
      ['Kosten prüfen und die nächste Aktion planen', 'Vergleichen Sie die Messwerte mit dem Ausgangswert. Prüfen Sie Maßnahmen, Ausgaben und offene Abrechnungen. Halten Sie Ihre Entscheidung fest, drucken Sie den Bericht oder exportieren Sie die Kennzahlen als CSV.'],
    ],
    editionPreview: 'Altgerätesammlung 2026 und 2027', preview: 'Bericht zu den drei Phasen der Kampagne 2026', openPdf: 'PDF öffnen',
    alt: 'Vergleich der Sammlungen 2026 und 2027. Der Anteil der Befragten, die Adresse und Öffnungszeiten kannten, stieg von 55 auf 60 Prozent.',
    example: 'Beispiel mit fiktiven Daten', caseTitle: 'Die drei Phasen der Altgerätesammlung 2026',
    caseIntro: 'Die Kommune möchte wissen, ob die Befragten Adresse und Öffnungszeiten der Sammelstelle kennen und ob dort häufiger Altgeräte abgegeben werden.',
    metric: 'Kennzahl', stages: ['Vorher', 'Im Verlauf', 'Nachher'],
    knowledge: 'Adresse und Öffnungszeiten bekannt', footfall: 'Abgaben je Öffnungstag', activities: 'Einträge im Planer', planned: 'Geplante Kosten (EUR)', actual: 'Istkosten (EUR)', pending: 'Noch offen',
    decision: 'Am Ende lag der Anteil der Befragten, die Adresse und Öffnungszeiten kannten, um 13 Prozentpunkte höher als zu Beginn. Pro Öffnungstag gab es 0,60 Abgaben mehr. Für die nächste Kampagne lohnt es sich zu prüfen, ob dieser Anstieg in den Folgewochen anhält.',
    interpretation: 'Jede Erhebung umfasst 100 abgeschlossene Befragungen von Personen, die die Auswahlkriterien erfüllten. Für die Nutzungsrate wurden die Abgaben durch die Zahl der Öffnungstage geteilt. Auch Jahreszeit und andere Sammelaktionen können die Veränderung erklären.',
    kit: 'Übungspaket', kitLead: 'Mit zwei Umfragen und einem Wochenprotokoll können Sie die Auswertung vor und nach einer Kampagne selbst erproben.',
    kitFiles: ['Einseitiger Bericht als PDF', 'Zwei anonyme Umfragen für den Import in LimeSurvey (.lss)', 'Leere CSV-Vorlage und Beispieldaten für neun Wochen', 'Anleitung zur Berechnung der Kennzahlen'],
    zip: 'Paket herunterladen (ZIP)', zipMeta: '6 Dateien auf Deutsch',
    start: 'Erste Schritte', startHeading: 'Die erste Kampagne anlegen',
    first: 'Laden Sie die ZIP-Datei in der Plugin-Verwaltung von LimeSurvey hoch und aktivieren Sie LimeControl Campaigns. Öffnen Sie den Planer im Verwaltungsmenü und tragen Sie das Kampagnenziel ein. Jetzt können Sie einen Termin, eine Frist und die geplanten Kosten erfassen.', practice: 'Möchten Sie zuerst die Auswertung ausprobieren? Entpacken Sie das Übungspaket. Die Anleitung erklärt den Import der Umfragen und die Arbeit mit der CSV-Beispieldatei.', kitDownload: 'Übungspaket herunterladen',
  },
};

export function renderCampaigns(lang) {
  const t = copy[lang];
  const examples = ROUTES.campaigns[lang] + t.folder + '/';
  const sample2026 = `${examples}${t.report}-0.2.0.pdf`;
  const editionSample = `${examples}${t.report}-0.3.0`;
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
          <a href="#editions" class="campaigns-inline">${esc(t.seeEditions)}</a>
        </div>
      </div>
      <figure class="campaigns-paper">
        <a href="${editionSample}.pdf" hreflang="${lang}" type="application/pdf">
          <div class="campaigns-sheet"><img src="${editionSample}.webp" alt="${esc(t.alt)}" width="595" height="842" fetchpriority="high"></div>
          <div class="campaigns-paper-caption"><strong>${esc(t.editionPreview)}</strong><span>${esc(t.openPdf)}</span></div>
        </a>
      </figure>
    </div></header>
    ${renderCampaignEditions(lang, editionSample + '.pdf', examples + t.register2027)}
    <section id="plugin" class="campaigns-section campaigns-workflow" aria-labelledby="workflow-title"><div class="container">
      <h2 id="workflow-title">${esc(t.workflow)}</h2>
      <p>${esc(t.useCase)}</p>
      <ul class="campaigns-steps">${t.steps.map(([heading, detail]) => `<li><h3>${esc(heading)}</h3><p>${esc(detail)}</p></li>`).join('')}</ul>
      <p>${esc(t.scope)} <a href="${release}">${esc(t.release)}</a></p>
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
        <p><a href="${sample2026}" type="application/pdf" hreflang="${lang}">${esc(t.openPdf)} · ${esc(t.preview)}</a></p>
      </div>
      <aside id="pakiet" class="campaigns-kit" aria-labelledby="kit-title">
        <h2 id="kit-title">${esc(t.kit)}</h2>
        <p>${esc(t.kitLead)}</p>
        <ul>${t.kitFiles.map(item => `<li>${esc(item)}</li>`).join('')}</ul>
        <a class="btn btn-ghost" href="${examples}${t.archive}" download>${esc(t.zip)}</a>
        <small>${esc(t.zipMeta)}</small>
        <p><a href="#start">${esc(t.start)}</a></p>
      </aside>
    </div></section>
    <section id="start" class="campaigns-section campaigns-start" aria-labelledby="start-title"><div class="container" id="pilot">
      <h2 id="start-title">${esc(t.startHeading)}</h2>
      <p>${esc(t.first)}</p>
      <p>${esc(t.practice)}</p>
      <div class="campaigns-actions">
        <a href="${campaignsInstaller}" class="btn btn-primary">${esc(t.download)} ${campaignsVersion} (ZIP)</a>
        <a href="${examples}${t.archive}" download class="campaigns-inline">${esc(t.kitDownload)}</a>
      </div>
    </div></section>
  </main>`;
  return {
    path: outputPath('campaigns', lang),
    html: layout({ lang, page: 'campaigns', title: t.title, description: t.description, body,
      extraHead: '<link rel="stylesheet" href="/assets/campaigns.css?v=5" />' }),
  };
}
