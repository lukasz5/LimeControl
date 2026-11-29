import { ROUTES, esc, layout, outputPath } from '../chrome.mjs';

const copy = {
  pl: {
    folder: 'elektroodpady', report: 'raport', archive: 'pakiet-elektroodpady.zip',
    title: 'LimeControl Campaigns – pilotaż ewaluacji kampanii społecznych',
    description: 'Zgłoś gminę lub NGO do pilotażu. Zobacz raport z przykładowej zbiórki elektroodpadów, pobierz dwie ankiety LimeSurvey i wzór rejestru CSV.',
    audience: 'Pilotaż dla gmin i organizacji pozarządowych',
    lead: 'Czy warto powtórzyć kampanię społeczną? W pilotażu wybierzemy z Twoim zespołem wskaźnik, zbierzemy dane przed akcją i po niej oraz zestawimy wynik z działaniami i budżetem.',
    apply: 'Zgłoś kampanię do pilotażu', seeKit: 'Zobacz pakiet',
    preview: 'Przykładowy raport gminny', openPdf: 'Otwórz PDF',
    alt: 'Podgląd jednostronicowego raportu o gminnej zbiórce elektroodpadów z przykładowymi wynikami i budżetem.',
    example: 'Przykład na danych fikcyjnych', caseTitle: 'Zbiórka elektroodpadów w gminie',
    caseIntro: 'Po czterech dyżurach informacyjnych i dwóch komunikatach gmina sprawdza, czy mieszkańcy znają adres i godziny otwarcia punktu zbiórki oraz jak często oddają sprzęt.',
    metric: 'Wskaźnik', before: 'Przed akcją', after: 'Po akcji',
    footfall: 'Przyjęcia elektroodpadów na dzień otwarcia', visits: ['2,0', '2,6'],
    knowledge: 'Osoby, które podały adres i godziny', scores: ['42 ze 100', '55 ze 100'],
    cost: 'Na działania wydano 2 280 zł z zaplanowanych 2 400 zł.',
    interpretation: 'W dwóch niezależnych ankietach pytano o to samo. Średnie obliczono z wpisów operatora za 12 dni otwarcia przed akcją i 15 po niej. Na zmianę mogła wpłynąć także pora roku lub inna zbiórka.',
    kit: 'Pakiet do pobrania', kitLead: 'Przećwicz przygotowanie raportu na tych samych danych.',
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
    title: 'LimeControl Campaigns – pilot for community campaign evaluation',
    description: 'Apply for a pilot with your municipality or NGO. Explore a sample e-waste report and download two LimeSurvey surveys and a CSV log.',
    audience: 'Pilot for municipalities and NGOs',
    lead: 'Is a community campaign worth running again? In the pilot, we help your team choose a measure, collect data before and after the campaign, and review the results alongside activities and spending.',
    apply: 'Apply for the pilot', seeKit: 'Explore the kit',
    preview: 'Sample municipal report', openPdf: 'Open PDF',
    alt: 'One-page e-waste collection report showing drop-offs, residents’ knowledge of the recycling centre and campaign spending.',
    example: 'Example with fictional data', caseTitle: 'A municipal e-waste collection campaign',
    caseIntro: 'After four information sessions and two public notices, the municipality checks whether residents know the collection point’s address and opening hours, and how often people drop off equipment.',
    metric: 'Measure', before: 'Before', after: 'After',
    footfall: 'Drop-offs per day open', visits: ['2.0', '2.6'],
    knowledge: 'People who identified the address and hours', scores: ['42 of 100', '55 of 100'],
    cost: 'The team spent PLN 2,280 of its PLN 2,400 budget.',
    interpretation: 'Two independent groups answered the same questions. The operator recorded drop-offs over 12 days open before the campaign and 15 after it. Seasonal patterns or other collections may also have influenced the change.',
    kit: 'Download the pilot kit', kitLead: 'Use the sample data to work through the report yourself.',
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
    title: 'LimeControl Campaigns – Pilotprojekt zur Auswertung sozialer Kampagnen',
    description: 'Melden Sie Ihre Kommune oder NGO zum Pilotprojekt an. Laden Sie den Beispielbericht zur Elektroschrottsammlung, zwei LimeSurvey-Umfragen und eine CSV-Vorlage herunter.',
    audience: 'Pilotprojekt für Kommunen und NGOs',
    lead: 'Lohnt es sich, eine Kampagne zu wiederholen? Im Pilotprojekt wählen wir mit Ihrem Team eine Kennzahl aus, erheben Daten vor und nach der Aktion und stellen sie den durchgeführten Maßnahmen und den Kosten gegenüber.',
    apply: 'Kampagne zum Pilotprojekt anmelden', seeKit: 'Beispielpaket ansehen',
    preview: 'Kommunaler Beispielbericht', openPdf: 'PDF öffnen',
    alt: 'Einseitiger Bericht über die Abgabe von Elektroaltgeräten, die Bekanntheit des Wertstoffhofs und die Ausgaben der Kommune.',
    example: 'Beispiel mit fiktiven Daten', caseTitle: 'Eine Kommune sammelt Elektroschrott',
    caseIntro: 'Nach vier Infoterminen und zwei Mitteilungen prüft die Kommune, ob die Befragten Adresse und Öffnungszeiten der Sammelstelle kennen und wie oft dort Altgeräte abgegeben werden.',
    metric: 'Kennzahl', before: 'Vorher', after: 'Nachher',
    footfall: 'Abgaben von Altgeräten je Öffnungstag', visits: ['2,0', '2,6'],
    knowledge: 'Befragte mit richtiger Adresse und Öffnungszeit', scores: ['42 von 100', '55 von 100'],
    cost: 'Von den geplanten 2.400 PLN wurden 2.280 PLN ausgegeben.',
    interpretation: 'Zwei unabhängige Gruppen beantworteten dieselben Fragen. Die Sammelstelle zählte die Abgaben an 12 Öffnungstagen vor und 15 nach der Aktion. Auch die Jahreszeit oder andere Sammlungen können den Unterschied beeinflusst haben.',
    kit: 'Beispielpaket herunterladen', kitLead: 'Vollziehen Sie die Auswertung mit den Beispieldaten selbst nach.',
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
  const body = `<main class="campaigns" id="main">
    <header class="campaigns-intro"><div class="container campaigns-cover">
      <div class="campaigns-introduction">
        <p class="campaigns-kicker">${esc(t.audience)}</p>
        <h1>LimeControl <span>Campaigns</span></h1>
        <p class="campaigns-lead">${esc(t.lead)}</p>
        <div class="campaigns-actions">
          <a href="#pilot" class="btn btn-primary">${esc(t.apply)}</a>
          <a href="#pakiet" class="campaigns-inline">${esc(t.seeKit)}</a>
        </div>
      </div>
      <figure class="campaigns-paper">
        <a href="${examples}${t.report}.pdf" hreflang="${lang}" type="application/pdf">
          <div class="campaigns-sheet"><img src="${examples}${t.report}.webp" alt="${esc(t.alt)}" width="595" height="842" fetchpriority="high"></div>
          <div class="campaigns-paper-caption"><strong>${esc(t.preview)}</strong><span>${esc(t.openPdf)}</span></div>
        </a>
      </figure>
    </div></header>
    <section id="pakiet" class="campaigns-section" aria-labelledby="case-title"><div class="container campaigns-example">
      <div class="campaigns-outcomes">
        <p class="campaigns-kicker">${esc(t.example)}</p>
        <h2 id="case-title">${esc(t.caseTitle)}</h2>
        <p>${esc(t.caseIntro)}</p>
        <table class="campaigns-results" aria-labelledby="case-title">
          <thead><tr><th scope="col">${esc(t.metric)}</th><th scope="col">${esc(t.before)}</th><th scope="col">${esc(t.after)}</th></tr></thead>
          <tbody>${[[t.footfall, ...t.visits], [t.knowledge, ...t.scores]].map(([name, before, after]) => `<tr><th scope="row">${esc(name)}</th><td>${esc(before)}</td><td>${esc(after)}</td></tr>`).join('')}</tbody>
        </table>
        <p>${esc(t.cost)}</p><p class="campaigns-note">${esc(t.interpretation)}</p>
      </div>
      <aside class="campaigns-kit" aria-labelledby="kit-title">
        <h2 id="kit-title">${esc(t.kit)}</h2>
        <p>${esc(t.kitLead)}</p>
        <ul>${t.kitFiles.map(item => `<li>${esc(item)}</li>`).join('')}</ul>
        <a class="btn btn-primary" href="${examples}${t.archive}" download>${esc(t.zip)}</a>
        <small>${esc(t.zipMeta)}</small>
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
      extraHead: '<link rel="stylesheet" href="/assets/campaigns.css?v=1" />' }),
  };
}
