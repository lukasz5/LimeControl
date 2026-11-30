import { esc } from '../chrome.mjs';

const copy = {
  pl: {
    title: 'Trzy lata zbiórki elektroodpadów',
    intro: 'Czy mieszkańcy wiedzieli, gdzie oddać sprzęt, ile razy skorzystali z punktu i ile kosztowały działania gminy? Przykład porównuje edycje 2026, 2027 i 2028 na danych fikcyjnych.',
    pdf: 'Pobierz porównanie trzech edycji (PDF)', csv: 'Pobierz dane porównawcze (CSV)',
    comparison: 'Wyniki i koszty etapu ex post',
    instruction: 'W każdym roku wynik ankiety obliczono na podstawie 100 odpowiedzi. Pod wartościami z 2027 i 2028 roku podano zmianę względem poprzedniego roku.',
    measure: 'Miara', knowledge: 'Badani znający adres i godziny otwarcia punktu', uses: 'Przyjęcia na dzień otwarcia',
    planned: 'Koszt planowany (EUR)', actual: 'Koszt rzeczywisty (EUR)', points: 'p.p.', pending: 'Do rozliczenia',
    exportScope: 'Pełny PDF i CSV obejmują także etapy ex ante i mid-term oraz koszty całej kampanii.',
    how: 'Jak porównać własne edycje?',
    steps: [
      ['Powtórz kampanię', 'W planerze wybierz „Powtórz lub porównaj kampanię”. Nazwij kolejną edycję i podaj nową datę startu, np. 1 października 2027. Wydarzenia, zadania, osoby odpowiedzialne, plan wydatków i definicja wskaźnika przejdą do nowej edycji. Tak samo utwórz edycję 2028.'],
      ['Uzupełnij dane każdej edycji', 'Podłącz ankietę danego roku, wczytaj tygodniowy rejestr i wpisz rozliczone wydatki. W rejestrze z 2027 roku odnotowano 15 przyjęć przez 5 dni otwarcia.'],
      ['Wybierz lata i pobierz zestawienie', 'Otwórz „Porównanie edycji rok do roku”, zaznacz trzy edycje i kliknij „Pokaż zestawienie”. Pobierz PDF do udostępnienia lub CSV do analizy. Jeśli wybierzesz tylko 2026 i 2028, zobaczysz oba wyniki oraz wyjaśnienie, że do obliczenia zmiany r/r brakuje roku 2027.'],
    ],
    input: 'Pobierz rejestr 2027 do importu (CSV)',
  },
  en: {
    title: 'Three years of municipal e-waste collection',
    intro: 'Did residents know where to take used equipment? How often did they use the collection point, and what did the municipality spend? This example compares the 2026, 2027 and 2028 campaigns using fictional data.',
    pdf: 'Download the three-edition comparison (PDF)', csv: 'Download the comparison data (CSV)',
    comparison: 'Ex post results and costs',
    instruction: 'Each survey result is based on 100 responses. The figure below each 2027 and 2028 value shows the change from the previous year.',
    measure: 'Measure', knowledge: 'Respondents who knew the address and opening hours', uses: 'Drop-offs per day open',
    planned: 'Planned cost (EUR)', actual: 'Actual cost (EUR)', points: 'pp', pending: 'Pending',
    exportScope: 'The full PDF and CSV also include the ex ante and mid-term stages and the costs of the whole campaign.',
    how: 'How to compare your own campaigns',
    steps: [
      ['Repeat the campaign', 'Choose “Repeat or compare campaign” in the planner. Name the next edition and enter a new start date, such as 1 October 2027. Events, tasks, assignees, planned costs and the indicator definition carry over. Repeat the process for 2028.'],
      ['Add records for each year', 'Link that year’s survey, import the weekly collection log and enter actual costs as they become available. The 2027 log records 15 drop-offs over 5 days open.'],
      ['Select years and download the comparison', 'Open “Year-on-year edition comparison”, select all three editions and choose “Show comparison”. Download the PDF to share or the CSV for analysis. Selecting only 2026 and 2028 shows both results and explains that 2027 is missing from the year-on-year comparison.'],
    ],
    input: 'Download the 2027 log for import (CSV)',
  },
  de: {
    title: 'Drei Jahre kommunale Altgerätesammlung',
    intro: 'Wussten die Befragten, wo sie Altgeräte abgeben konnten? Wie oft wurde die Sammelstelle genutzt und was gab die Kommune aus? Das Beispiel vergleicht die Kampagnen von 2026, 2027 und 2028 anhand fiktiver Daten.',
    pdf: 'Vergleich der drei Kampagnenrunden herunterladen (PDF)', csv: 'Vergleichsdaten herunterladen (CSV)',
    comparison: 'Ergebnisse und Kosten der Ex-post-Phase',
    instruction: 'Jeder Umfragewert beruht auf 100 Antworten. Unter den Werten für 2027 und 2028 steht die Änderung gegenüber dem Vorjahr.',
    measure: 'Kennzahl', knowledge: 'Befragte, die Adresse und Öffnungszeiten kannten', uses: 'Abgaben je Öffnungstag',
    planned: 'Plankosten (EUR)', actual: 'Istkosten (EUR)', points: 'Prozentpunkte', pending: 'Abrechnung offen',
    exportScope: 'Der vollständige Vergleich als PDF oder CSV enthält auch die Ex-ante- und die Zwischenbewertung sowie die Gesamtkosten jeder Kampagne.',
    how: 'So vergleichen Sie Ihre Kampagnenrunden',
    steps: [
      ['Kampagne wiederholen', 'Wählen Sie in der Planung „Kampagne wiederholen oder vergleichen“. Benennen Sie die neue Runde und geben Sie einen Starttermin ein, etwa den 1. Oktober 2027. Termine, Aufgaben, Zuständigkeiten, Plankosten und die Definition der Kennzahl werden übernommen. Legen Sie so auch die Runde 2028 an.'],
      ['Daten für jedes Jahr erfassen', 'Verknüpfen Sie die jeweilige Umfrage, importieren Sie das Wochenregister und tragen Sie die abgerechneten Kosten ein. Das Register für 2027 enthält 15 Abgaben an 5 Öffnungstagen.'],
      ['Jahre auswählen und Vergleich herunterladen', 'Öffnen Sie „Kampagnenrunden im Jahresvergleich“, markieren Sie alle drei Runden und wählen Sie „Vergleich anzeigen“. Laden Sie das PDF zur Weitergabe oder die CSV-Datei zur Auswertung herunter. Wenn Sie nur 2026 und 2028 auswählen, sehen Sie beide Ergebnisse und den Hinweis, dass für den Vorjahresvergleich das Jahr 2027 fehlt.'],
    ],
    input: 'Register 2027 zum Import herunterladen (CSV)',
  },
};

export function renderCampaignEditions(lang, comparisonBase, register2027Url) {
  const t = copy[lang];
  const percent = new Intl.NumberFormat(lang, { style: 'percent' });
  const decimal = new Intl.NumberFormat(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const years = [2026, 2027, 2028];
  const rows = [
    { name: t.knowledge, values: [55, 60, 58], format: n => percent.format(n / 100), change: n => n + ' ' + t.points },
    { name: t.uses, values: [39 / 15, 15 / 5, 14 / 5], format: decimal.format, change: decimal.format },
    { name: t.planned, values: [120, 120, 126], format: String, change: n => n + ' EUR' },
    { name: t.actual, values: [109, 100, null], format: String, change: n => n + ' EUR' },
  ];

  function cells({ values, format, change }) {
    return values.map((value, i) => {
      const difference = i > 0 && value !== null && values[i - 1] !== null ? value - values[i - 1] : null;
      const sign = difference > 0 ? '+' : difference < 0 ? '−' : '';
      const annualChange = difference === null ? '' : '<small>' + esc(sign + change(Math.abs(difference))) + '</small>';
      return '<td data-label="' + years[i] + '">' + esc(value === null ? t.pending : format(value)) + annualChange + '</td>';
    }).join('');
  }

  return `<section id="editions" class="campaigns-section campaigns-editions" aria-labelledby="editions-title">
    <div class="container">
      <h2 id="editions-title">${esc(t.title)}</h2>
      <p>${esc(t.intro)}</p>
      <div class="campaigns-actions">
        <a class="campaigns-inline" href="${esc(comparisonBase + '.pdf')}" download hreflang="${lang}" type="application/pdf">${esc(t.pdf)}</a>
        <a class="campaigns-inline" href="${esc(comparisonBase + '.csv')}" download hreflang="${lang}" type="text/csv">${esc(t.csv)}</a>
      </div>
      <div class="campaigns-editions-grid">
        <div class="campaigns-editions-comparison">
          <h3 id="editions-comparison-title">${esc(t.comparison)}</h3>
          <p id="editions-table-help">${esc(t.instruction)}</p>
          <table class="table campaigns-results campaigns-editions-table" aria-labelledby="editions-comparison-title" aria-describedby="editions-table-help">
            <thead><tr><th scope="col">${esc(t.measure)}</th>${years.map(year => `<th scope="col">${year}</th>`).join('')}</tr></thead>
            <tbody>${rows.map(row => `<tr><th scope="row">${esc(row.name)}</th>${cells(row)}</tr>`).join('')}</tbody>
          </table>
          <p class="campaigns-note">${esc(t.exportScope)}</p>
        </div>
        <div class="campaigns-editions-guide">
          <h3>${esc(t.how)}</h3>
          <ol class="campaigns-editions-steps">${t.steps.map(([title, body], i) => `
            <li><h4>${esc(title)}</h4><p>${esc(body)}</p>${i === 1 ? `<a class="campaigns-inline" href="${esc(register2027Url)}" download hreflang="${lang}" type="text/csv">${esc(t.input)}</a>` : ''}</li>`).join('')}
          </ol>
        </div>
      </div>
    </div>
  </section>`;
}
