import { ROUTES, esc, layout, outputPath } from '../chrome.mjs';
import { electionRelease } from './election-research.mjs';

const product = 'LimeControl Elections';

const copy = {
  pl: {
    title: 'LimeControl Elections – planer kampanii dla komitetu wyborczego',
    description: 'Wybierz kraj i obszar kampanii, zaplanuj wydarzenia, zadania i budżet. Sprawdź oficjalne wyniki wyborów w archiwach 29 krajów.',
    lead: 'Prowadź kampanię komitetu w jednym kalendarzu. Przy każdym wydarzeniu widzisz, kto odpowiada za przygotowania, co trzeba zrobić na czas i ile wydano w stosunku do planu.',
    setup: 'Zakładając kampanię, wybierz kraj i obszar działania. Możesz od razu ułożyć trasę spotkań i przypisać wydarzenia do miejsc z krajowego wykazu. Dwie fale sondażu możesz dołączyć później.',
    downloadZip: 'Pobierz wtyczkę',
    archives: 'Jakie wyniki zobaczysz w swoim kraju?',
    archiveScope: 'Planer obejmuje 27 państw UE, Szwajcarię i USA. W archiwum kampanii wybierasz wybory i jednostkę terytorialną. Przy tabeli wyników znajdziesz link do oficjalnego źródła.',
    examples: 'Dla wyborów do Bundestagu w 2025 r. dostępne są oba głosy dla kraju, 16 landów i 299 okręgów. Francja obejmuje obie tury wyborów prezydenckich w 2022 r. i 107 jednostek z urzędowego zestawienia w każdej turze. Archiwum rumuńskiej drugiej tury z 2025 r. zawiera wynik krajowy i przykładowe wyniki z trzech okręgów (județe).',
    available: 'Przykład kampanii', country: 'Polska',
    module: 'Zobacz, jak komitet przygotowuje debatę i udostępnia zatwierdzoną trasę wybranym osobom. Po zalogowaniu ekipa otwiera nawigację na telefonie i oznacza odwiedzone przystanki.',
    planner: 'Zobacz przykład planera', route: 'Zobacz trasę dnia', files: 'Pobierz wtyczkę i przykłady',
    workflow: 'Od wydarzenia do rozliczenia',
    parts: [
      ['Ułóż kalendarz', 'Wpisz spotkanie lub debatę, określ daty i obszar. Na mapie dnia sprawdzisz odległości między przystankami i szacowany czas przejazdu przed kolejnym spotkaniem.'],
      ['Rozdziel zadania', 'Przypisz przygotowanie materiałów do wydarzenia, wskaż osobę lub zespół i podaj termin. Po wykonaniu zadania zmień jego status.'],
      ['Rozlicz wydatki', 'Zapisz planowany koszt przy wydarzeniu i przy każdym płatnym zadaniu. Po realizacji wpisz kwoty rzeczywiste. Podsumowanie uwzględnia każdą pozycję raz i wskazuje brakujące kwoty.'],
    ],
    reportHeading: 'Raport dla komitetu po dwóch falach',
    reportText: 'Po obu falach porównasz zmianę poparcia w całej kampanii z terminami i kosztami działań. W module Polska możesz też zestawić wyniki dla wybranych powiatów lub gmin, jeżeli oba sondaże zawierają zgodne pytanie o obszar.',
    report: 'Zobacz raport dla dwóch powiatów',
    exitText: 'W Polsce pracownia może przygotować exit poll z losowaniem obwodów w warstwach.',
  },
  en: {
    title: 'LimeControl Elections – campaign planner for election committees',
    description: 'Choose a country and campaign area, schedule events and tasks, set a budget and look up official election results in 29 country archives.',
    lead: 'Run your committee’s campaign from one calendar. For each event, see who is responsible, what is due and how actual spending compares with the budget.',
    setup: 'When you create a campaign, choose the country and the area you cover. You can plan a daily route and assign events to places in that country’s directory. You can link two polling waves later. The planner interface is in Polish.',
    downloadZip: 'Download the plugin',
    archives: 'Which election results can you look up?',
    archiveScope: 'The planner covers all 27 EU countries, Switzerland and the United States. Select an election and an area in the campaign archive. Each results table links to its official source.',
    examples: 'Germany’s 2025 Bundestag election includes first and second votes nationwide, for all 16 states and for all 299 constituencies. France’s 2022 presidential election covers both rounds and all 107 units in each official departmental file. The Romanian 2025 presidential runoff includes the national result and a sample of three counties (județe).',
    available: 'Campaign example', country: 'Poland',
    module: 'See how a committee prepares for a debate and shares the approved route with selected team members. They sign in on their phones, open directions and mark each stop as visited.',
    planner: 'See the planner example', route: 'See a day’s route', files: 'Download the plugin and examples',
    workflow: 'From planning an event to checking the bill',
    parts: [
      ['Plan the calendar', 'Enter a meeting or debate, set the dates and select the area. Open the day’s route map to check distances between stops and estimated driving times before the next meeting.'],
      ['Assign the work', 'Link a task such as preparing materials to the event, name the person or team responsible and set a deadline. Mark the task complete when it is done.'],
      ['Track spending', 'Enter the budget for the event and any tasks with a cost. Record actual amounts as they come in. The summary counts each item once and flags missing amounts.'],
    ],
    reportHeading: 'A committee report after two polling waves',
    reportText: 'After both surveys, compare the change in support across the campaign area with the dates and costs of your activities. The Poland module also supports comparisons between selected counties or municipalities when both surveys use matching geography questions.',
    report: 'See a report for two Polish counties',
    exitText: 'In Poland, the polling team can also run an exit poll with a stratified sample of polling districts.',
  },
  de: {
    title: 'LimeControl Elections – Wahlkampfplaner für Wahlkomitees',
    description: 'Wählen Sie Land und Wahlkampfgebiet, planen Sie Veranstaltungen, Aufgaben und Budget. Rufen Sie amtliche Wahlergebnisse in 29 Länderarchiven ab.',
    lead: 'Koordinieren Sie den Wahlkampf Ihres Komitees in einem Kalender. Für jede Veranstaltung sehen Sie, wer zuständig ist, welche Aufgaben anstehen und wie die Ausgaben im Vergleich zum Budget ausfallen.',
    setup: 'Wählen Sie beim Anlegen Ihres Wahlkampfs das Land und Ihr Einsatzgebiet. Sie können Tagesrouten planen und Veranstaltungen den Gebieten aus dem Landesverzeichnis zuordnen. Zwei Befragungswellen lassen sich später verknüpfen. Die Bedienoberfläche ist auf Polnisch.',
    downloadZip: 'Plugin herunterladen',
    archives: 'Welche Wahlergebnisse sind für Ihr Land verfügbar?',
    archiveScope: 'Der Planer umfasst alle 27 EU-Staaten, die Schweiz und die USA. Wählen Sie im Archiv Ihres Wahlkampfs eine Wahl und ein Gebiet. Bei jeder Ergebnistabelle finden Sie den Link zur amtlichen Quelle.',
    examples: 'Für die Bundestagswahl 2025 liegen Erst- und Zweitstimmen für das Bundesgebiet, alle 16 Länder und alle 299 Wahlkreise vor. Das französische Archiv enthält beide Runden der Präsidentschaftswahl 2022 mit jeweils allen 107 Gebietseinheiten der amtlichen Départementstatistik. Für die rumänische Stichwahl 2025 stehen das landesweite Ergebnis und Beispiele aus drei Kreisen (județe) zur Verfügung.',
    available: 'Wahlkampfbeispiel', country: 'Polen',
    module: 'Sehen Sie, wie ein Komitee eine Debatte vorbereitet und die bestätigte Route für ausgewählte Teammitglieder freigibt. Nach der Anmeldung können diese auf dem Smartphone die Navigation öffnen und besuchte Stationen abhaken.',
    planner: 'Beispiel im Wahlkampfplaner ansehen', route: 'Beispiel für eine Tagesroute', files: 'Plugin und Beispiele herunterladen',
    workflow: 'Von der Terminplanung bis zur Abrechnung',
    parts: [
      ['Termine planen', 'Tragen Sie eine Versammlung oder eine Debatte mit Datum und Gebiet ein. Auf der Karte der Tagesroute sehen Sie die Entfernung zwischen den Stationen und die geschätzte Fahrzeit bis zum nächsten Termin.'],
      ['Aufgaben verteilen', 'Ordnen Sie etwa die Vorbereitung der Materialien einer Veranstaltung zu. Tragen Sie die zuständige Person oder das Team und die Frist ein. Nach Abschluss markieren Sie die Aufgabe als erledigt.'],
      ['Ausgaben abrechnen', 'Erfassen Sie die geplanten Kosten für die Veranstaltung und für einzelne Aufgaben. Tragen Sie die tatsächlichen Beträge nach. Die Übersicht zählt jeden Posten einmal und weist auf fehlende Angaben hin.'],
    ],
    reportHeading: 'Bericht für das Komitee nach zwei Befragungswellen',
    reportText: 'Nach beiden Befragungen können Sie die Veränderung der Zustimmung im gesamten Wahlkampfgebiet mit den Terminen und Kosten Ihrer Aktivitäten vergleichen. Im Modul Polen sind auch Vergleiche zwischen ausgewählten Kreisen oder Gemeinden möglich, wenn beide Umfragen dieselben Gebietsangaben erfassen.',
    report: 'Beispielbericht für zwei polnische Kreise ansehen',
    exitText: 'In Polen kann das Institut zudem eine Nachwahlbefragung mit einer geschichteten Stichprobe von Stimmbezirken durchführen.',
  },
};

const coordination = {
  pl: {
    category: 'Planer kampanii wyborczej', moduleName: 'Moduł Polska', explore: 'Jak sztab współpracuje z centralą',
    status: `Wersja ${electionRelease.version}`, statusNote: 'Pakiet zawiera mapy wyborcze i planer dla centrali. Instalator sprawdziliśmy na LimeSurvey CE 6.17.19 i 7.11.0.',
    mapTitle: 'Wynik wyborów i trasa sztabu', mapAlt: 'Polska podzielona na 85 okręgów sejmikowych. Przykładowa trasa prowadzi z Gdańska przez Warszawę do Łodzi.',
    vote: 'Udział KO w ważnych głosach do sejmików w 2024 r.', routeKey: 'Przykładowa trasa i przystanki', eventKey: 'Wydarzenie w Warszawie', sources: 'Wyniki PKW', boundaries: 'Granice GUGiK',
    map: 'Co wydarzyło się w tym okręgu?', mapBody: 'Kliknij okręg, wybierz listę lub kandydata i ustaw daty kampanii. Obok historycznego wyniku zobaczysz wydarzenia i trasy, które miały tam przystanek. W mazowieckim okręgu nr 1 KO zdobyła 131 121 z 261 250 ważnych głosów (50,19%). Pokazana trasa i wydarzenie są przykładowe.',
    coverage: 'Mapa obejmuje 35 zestawów wyborów lub tur w 29 krajach. W Niemczech pokazuje drugie głosy w 299 okręgach Bundestagu z 2025 r., a w USA głosy powszechne w 50 stanach i Dystrykcie Kolumbii z 2024 r. W Hiszpanii dostępna jest frekwencja, w Luksemburgu udział w mandatach. W Grecji mapa obejmuje Ateny A, w Rumunii trzy jednostki regionalne. Przy każdej warstwie podano źródło i zakres granic.',
    hq: 'Centrala i lokalne sztaby', hqBody: 'Sztab kandydata prowadzi własny kalendarz, budżet i trasy. Centrala może przydzielić mu budżet i przekazać wytyczne. Przed odprawą sztab wybiera wydarzenia i zatwierdzone dni tras, sprawdza podgląd i publikuje zestawienie. Centrala widzi na mapie działania wszystkich zespołów lub jednego wskazanego sztabu. Sztab może wycofać publikację.',
    materials: 'Wspólne materiały do pracy', materialsBody: 'Centrala może przekazać zespołom link do folderu lub szablonu, a sztab zapisać w planerze plakat, ulotkę albo dokument. Wersja 0.13.0 ma także integracje z Nextcloud i Canva wymagające konfiguracji przez administratora. Przeglądanie plików i tworzenie projektów sprawdziliśmy w testach lokalnych. Połączenie z kontami dostawców wymaga weryfikacji przy wdrożeniu.',
  },
  en: {
    category: 'Election campaign planner', moduleName: 'Poland module', explore: 'How teams work with headquarters',
    status: `Version ${electionRelease.version}`, statusNote: 'The download includes election maps and the headquarters planner. We tested the installer on LimeSurvey CE 6.17.19 and 7.11.0.',
    mapTitle: 'Election results and a campaign route', mapAlt: 'Poland’s 85 regional assembly constituencies. A sample route connects Gdańsk, Warsaw and Łódź.',
    vote: 'Civic Coalition share of valid votes in the 2024 regional assembly elections', routeKey: 'Sample route and stops', eventKey: 'Event in Warsaw', sources: 'PKW results', boundaries: 'GUGiK boundaries',
    map: 'Which events took place in this constituency?', mapBody: 'Select a constituency and a party list or candidate, then set the campaign dates. The map shows the historical result alongside events and routes that stopped there. Civic Coalition received 131,121 of 261,250 valid votes (50.19%) in Mazowieckie constituency 1. The route and event shown here are examples.',
    coverage: 'The map covers 35 election or round datasets across 29 countries. Germany shows second votes in all 299 constituencies in the 2025 Bundestag election. The US shows the 2024 popular vote in the 50 states and DC. Spain shows turnout and Luxembourg shows seat shares. Coverage in Greece is limited to Athens A and in Romania to three counties. Each layer gives its geographic scope and source.',
    hq: 'Headquarters and local teams', hqBody: 'Candidates’ teams manage their own calendars, routes and budgets. Headquarters can allocate funds and share a brief. For a campaign meeting, each team selects events and approved route days, checks the preview and shares its report. Headquarters can view all participating teams on the same map or select one. Each team can withdraw its report.',
    materials: 'Campaign materials', materialsBody: 'Headquarters can share a folder or template. Each team can keep links to leaflets, posters and documents in its planner. Version 0.13.0 also includes administrator-configured Nextcloud and Canva integrations. File browsing and design creation have been tested locally. Live provider accounts still need verification during setup.',
  },
  de: {
    category: 'Planer für den Wahlkampf', moduleName: 'Modul Polen', explore: 'Zusammenarbeit mit der Zentrale',
    status: `Version ${electionRelease.version}`, statusNote: 'Das Paket enthält Wahlkarten und den Planer für die Zentrale. Die Installation wurde mit LimeSurvey CE 6.17.19 und 7.11.0 geprüft.',
    mapTitle: 'Wahlergebnis und Wahlkampfroute', mapAlt: 'Polen mit den 85 Wahlkreisen für die Regionalparlamente. Eine Beispielroute verbindet Gdańsk, Warschau und Łódź.',
    vote: 'Anteil der Bürgerkoalition an den gültigen Stimmen bei den polnischen Regionalwahlen 2024', routeKey: 'Beispielroute mit Stationen', eventKey: 'Veranstaltung in Warschau', sources: 'Ergebnisse der PKW', boundaries: 'Grenzen des GUGiK',
    map: 'Welche Termine lagen in diesem Wahlkreis?', mapBody: 'Wählen Sie einen Wahlkreis, eine Liste oder eine Person und den Zeitraum des Wahlkampfs. Neben dem früheren Ergebnis sehen Sie Termine und Routen mit einem Halt im Wahlkreis. Im masowischen Wahlkreis 1 erhielt die Bürgerkoalition 131.121 von 261.250 gültigen Stimmen (50,19 %). Die gezeigte Route und die Veranstaltung sind Beispiele.',
    coverage: 'Die Karte umfasst 35 Datensätze zu Wahlen oder Wahlgängen in 29 Ländern. Für Deutschland zeigt sie die Zweitstimmen in allen 299 Wahlkreisen der Bundestagswahl 2025, für die USA die Wählerstimmen 2024 in den 50 Bundesstaaten und Washington, D.C. Spanien zeigt die Wahlbeteiligung, Luxemburg die Sitzanteile. Für Griechenland ist Athen A erfasst, für Rumänien sind es drei Kreise. Jede Kartenebene nennt Quelle und Gebietsstand.',
    hq: 'Zentrale und örtliche Wahlkampfteams', hqBody: 'Die Teams der Kandidierenden führen eigene Kalender, Routen und Budgets. Die Zentrale kann Mittel zuweisen und Arbeitsaufträge teilen. Vor der Lagebesprechung wählt das Team Veranstaltungen und bestätigte Tagesrouten aus, prüft die Vorschau und gibt den Bericht frei. Die Zentrale sieht alle beteiligten Teams oder ein einzelnes Team auf der Karte. Das Team kann seine Freigabe zurückziehen.',
    materials: 'Materialien für den Wahlkampf', materialsBody: 'Die Zentrale kann einen Ordner oder eine Vorlage freigeben. Die Teams sammeln Links zu Flyern, Plakaten und Dokumenten im Planer. Version 0.13.0 enthält außerdem Anbindungen an Nextcloud und Canva, die administrativ eingerichtet werden. Dateizugriff und Entwurfserstellung wurden lokal getestet. Die Verbindung zu echten Anbieterkonten wird bei der Einrichtung geprüft.',
  },
};

export function renderElections(lang) {
  const t = copy[lang];
  const v = coordination[lang];
  const moduleUrl = ROUTES.electionPoland[lang];
  const body = `<main id="main" class="elections-home">
    <header class="elections-intro">
      <div class="container elections-intro-grid">
        <div>
          <p class="elections-kicker">${esc(v.category)}</p>
          <h1>${product}</h1>
          <p class="elections-lead">${esc(t.lead)}</p>
          <p class="muted">${esc(t.setup)}</p>
          <div id="download">
            <p><a class="btn btn-primary" href="${esc(electionRelease.directory + electionRelease.zip)}" download>${esc(t.downloadZip)} ${esc(electionRelease.version)} (ZIP)</a> <a class="btn btn-ghost" href="#preview">${esc(v.explore)}</a></p>
            <p><a href="${esc(electionRelease.guide.url)}" hreflang="en">${esc(electionRelease.guide.label[lang])}</a></p>
          </div>
          <p class="elections-release">${esc(v.statusNote)} <a href="${moduleUrl}">${esc(v.moduleName)}</a></p>
        </div>
        <figure id="map" class="elections-map">
          <figcaption><span>${esc(v.status)}</span><strong>${esc(v.mapTitle)}</strong></figcaption>
          <img src="/assets/screens/elections/map-PL.webp" alt="${esc(v.mapAlt)}" width="800" height="720" />
          <p>${esc(v.vote)}</p>
          <ul class="elections-scale">${['&lt;10%', '10–&lt;25%', '25–&lt;50%', '50–&lt;75%', '75–100%'].map((key, i) => `<li><i class="elections-bin-${i}"></i>${key}</li>`).join('')}</ul>
          <p class="elections-key"><span>●―● ${esc(v.routeKey)}</span><span>◆ ${esc(v.eventKey)}</span></p>
          <p class="elections-sources"><a href="https://samorzad2024.pkw.gov.pl/samorzad2024/pl/sejmik_wojewodztwa/okregi/140000">${esc(v.sources)}</a> · <a href="https://www.geoportal.gov.pl/pl/dane/panstwowy-rejestr-granic-prg/">${esc(v.boundaries)}</a></p>
        </figure>
      </div>
    </header>
    <div class="container">
      <section class="elections-workflow" aria-labelledby="workflow-title">
        <h2 id="workflow-title">${esc(t.workflow)}</h2>
        <div class="elections-phases">${t.parts.map(([heading, detail]) => `
          <div>
            <h3>${esc(heading)}</h3>
            <p>${esc(detail)}</p>
          </div>`).join('')}
        </div>
      </section>
      <section id="preview" class="elections-preview">
        <p class="elections-kicker">${esc(v.status)}</p><h2>${esc(v.hq)}</h2><p>${esc(v.hqBody)}</p>
        <div class="elections-details">
          <div><h3>${esc(v.map)}</h3><p>${esc(v.mapBody)}</p></div>
          <div><h3>${esc(v.materials)}</h3><p>${esc(v.materialsBody)}</p></div>
        </div>
      </section>
      <section class="elections-report" aria-labelledby="archive-title">
        <h2 id="archive-title">${esc(t.archives)}</h2>
        <div><p>${esc(t.archiveScope)}</p>
          <p class="elections-research-note">${esc(t.examples)}</p>
          <p class="elections-research-note"><strong>${esc(v.status)}</strong> · ${esc(v.coverage)}</p>
        </div>
      </section>
        <aside class="card elections-country" aria-labelledby="country-title">
          <div class="card-body">
            <p class="elections-module-label">${esc(t.available)}</p>
            <h2 class="card-title" id="country-title"><a href="${moduleUrl}">${esc(t.country)}</a></h2>
            <p>${esc(t.module)}</p>
            <div class="card-actions">
              <a class="btn btn-primary" href="${moduleUrl}#planner">${esc(t.planner)}</a>
              <a href="${moduleUrl}#route">${esc(t.route)}</a>
              <a href="${moduleUrl}#download">${esc(t.files)}</a>
            </div>
          </div>
        </aside>
      <section id="report" class="elections-report" aria-labelledby="report-title">
        <h2 id="report-title">${esc(t.reportHeading)}</h2>
        <div>
          <p>${esc(t.reportText)}</p>
          <a href="${moduleUrl}#report">${esc(t.report)}</a>
          <p class="elections-research-note">${esc(t.exitText)}</p>
        </div>
      </section>
    </div>
  </main>`;
  return {
    path: outputPath('election', lang),
    html: layout({ lang, page: 'election', title: t.title, description: t.description, body,
      extraHead: '<link rel="stylesheet" href="/assets/elections.css?v=3" />' }),
  };
}
