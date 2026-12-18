import { esc } from '../chrome.mjs';

export const catiRelease = '0.1.0';
export const catiZip = `/cati/LimeControlCati-${catiRelease}.zip`;

export const cati = {
  id: 'LimeControlCati',
  group: 'open',
  kind: 'plugin',
  title: { pl: 'CATI dla LimeSurvey: wywiady telefoniczne', en: 'CATI for LimeSurvey: telephone interviews', de: 'CATI für LimeSurvey: Telefoninterviews' },
  lead: {
    pl: 'Przygotuj próbę z uczestników ankiety. Ankieter pobiera sprawę, otwiera telefon i zapisuje odpowiedzi w kwestionariuszu LimeSurvey.',
    en: 'Build a sample from survey participants. The interviewer claims a case, opens the phone and enters answers in the LimeSurvey questionnaire.',
    de: 'Eine Stichprobe aus Umfrageteilnehmenden zusammenstellen. Interviewer übernehmen einen Fall, öffnen das Telefon und erfassen Antworten im LimeSurvey-Fragebogen.',
  },
  points: {
    pl: ['Kolejka zespołu, wyniki kontaktu i umówione oddzwonienia', 'Własny softphone, Twilio Voice w przeglądarce, aplikacja DIDWW phone.systems lub DIDWW przez Twilio BYOC', 'Wznowienie rozpoczętego wywiadu z tokenem uczestnika'],
    en: ['Team queue, contact outcomes and scheduled callbacks', 'Your softphone, Twilio Voice in the browser, the DIDWW phone.systems app or DIDWW via Twilio BYOC', 'Resume a partially completed interview with its participant token'],
    de: ['Teamwarteschlange, Kontaktergebnisse und vereinbarte Rückrufe', 'Eigenes Softphone, Twilio Voice im Browser, DIDWW phone.systems-App oder DIDWW über Twilio BYOC', 'Begonnene Interviews mit dem Zugangsschlüssel der befragten Person fortsetzen'],
  },
  where: {
    pl: 'Wystarczy LimeSurvey CE i własna telefonia. W Twilio i BYOC oddzwonienie trafia najpierw do dostępnego opiekuna sprawy, potem do zespołu. W phone.systems odbiera grupa skonfigurowana w DIDWW, a przy zwykłym telefonie trasę ustala Twoja centrala. Połączenia rozlicza operator.',
    en: 'Use LimeSurvey CE with your own phone service. Twilio and BYOC offer callbacks to the available case owner first, then to the study team. With phone.systems, the DIDWW ring group answers. With a softphone, your PBX routes the call. Carrier charges apply.',
    de: 'Sie benötigen LimeSurvey CE und einen eigenen Telefonanschluss. Twilio und BYOC leiten Rückrufe zuerst an die zuständige Person, sofern sie erreichbar ist, dann an das Studienteam. Bei phone.systems übernimmt die in DIDWW eingerichtete Rufgruppe. Beim Softphone steuert Ihre Telefonanlage die Verteilung. Es gelten die Tarife des Anbieters.',
  },
};

const labels = {
  pl: ['Paczka pilotażowa', 'Pobierz wtyczkę', 'Instrukcja (PL)', 'Ankieta (LSS, PL/EN/DE)', 'Próba testowa (CSV)', 'Przykład konfiguracji', 'Sumy SHA-256'],
  en: ['Pilot package', 'Download plugin', 'Guide (EN)', 'Survey (LSS, PL/EN/DE)', 'Sample participants (CSV)', 'Configuration example', 'SHA-256 checksums'],
  de: ['Pilotpaket', 'Plugin herunterladen', 'Anleitung (DE)', 'Umfrage (LSS, PL/EN/DE)', 'Testteilnehmende (CSV)', 'Beispielkonfiguration', 'SHA-256-Prüfsummen'],
};

export function catiDownloads(lang) {
  const [heading, button, ...linkLabels] = labels[lang];
  const files = [lang + '.md', 'cati-library.lss', 'participants.csv', 'provider.example.json', 'SHA256SUMS'];
  return `<div class="pcard-downloads">
    <p class="pcard-version">${esc(heading)} ${catiRelease}</p>
    <a class="btn btn-primary" href="${catiZip}" download>${esc(button)} (ZIP)</a>
    <ul>${files.map((file, i) => `<li><a href="/cati/${file}">${esc(linkLabels[i])}</a></li>`).join('')}</ul>
  </div>`;
}
