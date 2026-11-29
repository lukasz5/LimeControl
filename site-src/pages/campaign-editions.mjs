import { esc } from '../chrome.mjs';

const copy = {
  pl: {
    title: 'Jak powtórzyć zbiórkę elektroodpadów w kolejnym roku?',
    intro: 'Gmina przygotowuje edycję 2027 na podstawie kampanii z 2026 roku. Przykład wykorzystuje dane fikcyjne.',
    steps: [
      ['Skopiuj plan', 'Otwórz kampanię z 2026 roku i wybierz „Powtórz lub porównaj kampanię”. Wpisz nazwę „Zbiórka elektroodpadów 2027”. Nowa edycja przejmie cel, wydarzenia, zadania, osoby odpowiedzialne, plan wydatków i definicję wskaźnika.'],
      ['Przesuń terminy', 'Najwcześniejszy termin w planie przypadał 1 października 2026. Wpisz 1 października 2027 i kliknij „Utwórz kolejną edycję”. Termin oceny ex post przesunie się z 1 grudnia 2026 na 1 grudnia 2027.'],
      ['Dodaj dane z 2027 roku', 'Wszystkie działania znów mają status zaplanowanych. W karcie ex post podłącz ankietę z 2027 roku, a w raporcie wczytaj tygodniowy rejestr CSV. Koszty rzeczywiste, wartości bazowe, ustalenia i decyzje uzupełnisz dla tej edycji.'],
    ],
    comparison: 'Porównanie po kampanii (ex post)',
    instruction: 'W edycji 2027 ponownie wybierz „Powtórz lub porównaj kampanię”. Każdy wiersz zestawia ten sam etap obu edycji.',
    measure: 'Wskaźnik', change: 'Zmiana', knowledge: 'Badani znający adres i godziny otwarcia',
    uses: 'Przyjęcia na dzień otwarcia', planned: 'Koszt planowany (EUR)', actual: 'Koszt rzeczywisty (EUR)',
    points: 'p.p.', pending: 'Do rozliczenia',
    conclusion: 'Większy odsetek badanych znał punkt, a liczba przyjęć na dzień otwarcia wzrosła. Różnicę wydatków będzie można ocenić po rozliczeniu edycji 2027.',
    csv: 'Pobierz rejestr zbiórki 2027 (CSV)',
    sources: 'Rejestr zawiera 15 przyjęć przez 5 dni otwarcia. Wynik 60 ze 100 pochodzi z odrębnej ankiety ex post za 2027 rok.',
    pdf: 'Pobierz porównanie edycji 2026 i 2027 (PDF)',
  },
  en: {
    title: 'How do you run the e-waste collection again next year?',
    intro: 'A municipality uses its 2026 campaign to plan the 2027 edition. The example uses fictional data.',
    steps: [
      ['Copy the plan', 'Open the 2026 campaign and choose “Repeat or compare campaign”. Name the new edition “E-waste collection 2027”. It inherits the objective, events, tasks, assignees, planned costs and indicator definition.'],
      ['Shift the schedule', 'The first date in the plan was 1 October 2026. Enter 1 October 2027 and choose “Create the next edition”. The ex post evaluation moves from 1 December 2026 to 1 December 2027.'],
      ['Add the 2027 records', 'Every activity starts as planned. Link the 2027 survey on the ex post card, then import the weekly CSV log in the report. Enter actual costs, baselines, findings and decisions as the new campaign proceeds.'],
    ],
    comparison: 'Comparing the two editions after the campaign (ex post)',
    instruction: 'In the 2027 edition, choose “Repeat or compare campaign” again. Each row compares the same stage in both editions.',
    measure: 'Measure', change: 'Change', knowledge: 'Respondents who knew the address and opening hours',
    uses: 'Drop-offs per day open', planned: 'Planned cost (EUR)', actual: 'Actual cost (EUR)',
    points: 'pp', pending: 'Pending',
    conclusion: 'A larger share of respondents knew the collection point, and drop-offs per day open rose. The team can compare spending once the 2027 costs are recorded.',
    csv: 'Download the 2027 collection log (CSV)',
    sources: 'The log records 15 drop-offs over 5 days open. The result of 60 out of 100 comes from the separate 2027 ex post survey.',
    pdf: 'Download the 2026 and 2027 comparison (PDF)',
  },
  de: {
    title: 'Wie lässt sich die Altgerätesammlung im nächsten Jahr wiederholen?',
    intro: 'Eine Kommune plant die Sammlung 2027 auf Grundlage ihrer Kampagne von 2026. Die Daten in diesem Beispiel sind fiktiv.',
    steps: [
      ['Plan übernehmen', 'Öffnen Sie die Kampagne von 2026 und wählen Sie „Kampagne wiederholen oder vergleichen“. Nennen Sie die neue Runde „Altgerätesammlung 2027“. Ziel, Termine, Aufgaben, Zuständigkeiten, geplante Kosten und die Definition der Kennzahl werden übernommen.'],
      ['Termine verschieben', 'Der früheste Termin im Plan war der 1. Oktober 2026. Geben Sie den 1. Oktober 2027 ein und wählen Sie „Neue Runde anlegen“. Die Ex-post-Bewertung verschiebt sich vom 1. Dezember 2026 auf den 1. Dezember 2027.'],
      ['Daten für 2027 erfassen', 'Alle Maßnahmen beginnen im Status „Geplant“. Verknüpfen Sie die Umfrage von 2027 auf der Ex-post-Karte und importieren Sie die Wochenwerte im Bericht als CSV-Datei. Istkosten, Ausgangswerte, Befunde und Entscheidungen erfassen Sie für die neue Runde.'],
    ],
    comparison: 'Die beiden Kampagnenrunden im Ex-post-Vergleich',
    instruction: 'Wählen Sie in der Runde 2027 erneut „Kampagne wiederholen oder vergleichen“. Jede Zeile zeigt die Werte beider Runden in derselben Phase.',
    measure: 'Kennzahl', change: 'Änderung', knowledge: 'Befragte, die Adresse und Öffnungszeiten kannten',
    uses: 'Abgaben je Öffnungstag', planned: 'Plankosten (EUR)', actual: 'Istkosten (EUR)',
    points: 'Prozentpunkte', pending: 'Noch offen',
    conclusion: 'Ein größerer Anteil der Befragten kannte die Sammelstelle. Auch die Zahl der Abgaben je Öffnungstag stieg. Die Ausgaben lassen sich vergleichen, sobald die Kosten für 2027 abgerechnet sind.',
    csv: 'Register der Sammlung 2027 herunterladen (CSV)',
    sources: 'Im Register stehen 15 Abgaben an 5 Öffnungstagen. Das Ergebnis von 60 unter 100 Befragten stammt aus der gesonderten Ex-post-Erhebung 2027.',
    pdf: 'Vergleich der Runden 2026 und 2027 herunterladen (PDF)',
  },
};

export function renderCampaignEditions(lang, pdfUrl, csvUrl) {
  const t = copy[lang];
  const twoDecimals = new Intl.NumberFormat(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const percent = new Intl.NumberFormat(lang, { style: 'percent' });
  const columns = ['2026', '2027', t.change];
  const rows = [
    [t.knowledge, [percent.format(55 / 100), percent.format(60 / 100), '+5 ' + t.points], ['55 / 100', '60 / 100']],
    [t.uses, [twoDecimals.format(39 / 15), twoDecimals.format(15 / 5), '+' + twoDecimals.format(15 / 5 - 39 / 15)], ['39 / 15', '15 / 5']],
    [t.planned, ['120', '120', '0']],
    [t.actual, ['109', t.pending, '—']],
  ];

  return `<section id="editions" class="campaigns-section campaigns-editions" aria-labelledby="editions-title">
    <div class="container">
      <h2 id="editions-title">${esc(t.title)}</h2>
      <p>${esc(t.intro)}</p>
      <div class="campaigns-editions-grid">
        <div><ol class="campaigns-editions-steps">${t.steps.map(([title, body]) => `
          <li><h3>${esc(title)}</h3><p>${esc(body)}</p></li>`).join('')}
        </ol>
          <p class="campaigns-editions-download"><a class="campaigns-inline" href="${esc(csvUrl)}" download hreflang="${lang}">${esc(t.csv)}</a><small>${esc(t.sources)}</small></p>
        </div>
        <div class="campaigns-editions-comparison">
          <h3 id="editions-comparison-title">${esc(t.comparison)}</h3>
          <p>${esc(t.instruction)}</p>
          <table class="table campaigns-results campaigns-editions-table" aria-labelledby="editions-comparison-title">
            <thead><tr><th scope="col">${esc(t.measure)}</th>${columns.map(column => `<th scope="col">${esc(column)}</th>`).join('')}</tr></thead>
            <tbody>${rows.map(([name, values, detail]) => `<tr><th scope="row">${esc(name)}</th>${values.map((value, i) => `
              <td data-label="${esc(columns[i])}">${esc(value)}${detail?.[i] ? `<small>${esc(detail[i])}</small>` : ''}</td>`).join('')}</tr>`).join('')}</tbody>
          </table>
          <p>${esc(t.conclusion)}</p>
          <a class="campaigns-inline" href="${esc(pdfUrl)}" hreflang="${lang}" type="application/pdf">${esc(t.pdf)}</a>
        </div>
      </div>
    </div>
  </section>`;
}
