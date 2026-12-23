// Buduje przykładową ankietę PL/EN/DE: example/ocena-zegarka.lss. Użycie: node build.mjs
// Obraz jest częścią wtyczki (zastrzeżona nazwa „sample:watch”), więc przykład działa od razu po imporcie.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildLss, normalizeTemplate, DEFAULT_EMAILS } from '../../../../../survey-templates/lib/lss.mjs';

export const POINTS = { DIAL: { x: 36, y: 57.5 }, BEZEL: { x: 27, y: 70 }, CROWN: { x: 54.6, y: 79.8 }, STRAP: { x: 58, y: 39 }, BUCKLE: { x: 73, y: 14.5 } };
const config = {
  v: 1, image: 'sample:watch', advance: 'button',
  alt: {
    pl: 'Ilustracja: zegarek z jasną tarczą, granatowym pierścieniem, stalową kopertą i brązowym skórzanym paskiem ze sprzączką.',
    en: 'Illustration: a wristwatch with a light dial, navy bezel, steel case and brown leather strap with a buckle.',
    de: 'Illustration: Armbanduhr mit hellem Zifferblatt, dunkelblauer Lünette, Stahlgehäuse und braunem Lederarmband mit Schließe.',
  },
  points: POINTS,
};
const rate = [['1', ['Bardzo słabo', 'Very poor', 'Sehr schlecht']], ['2', ['Słabo', 'Poor', 'Schlecht']], ['3', ['Przeciętnie', 'Average', 'Durchschnittlich']], ['4', ['Dobrze', 'Good', 'Gut']], ['5', ['Bardzo dobrze', 'Very good', 'Sehr gut']]];
const mailDe = {
  invite_subj: 'Einladung zur Umfrage: {SURVEYNAME}', invite: 'Guten Tag {FIRSTNAME},<br /><br />wir laden Sie zur Umfrage „{SURVEYNAME}“ ein:<br />{SURVEYURL}<br /><br />Mit freundlichen Grüßen<br />{ADMINNAME} ({ADMINEMAIL})<br /><br />Keine weiteren Einladungen: {OPTOUTURL}',
  remind_subj: 'Erinnerung an die Umfrage: {SURVEYNAME}', remind: 'Guten Tag {FIRSTNAME},<br /><br />die Umfrage „{SURVEYNAME}“ ist noch offen:<br />{SURVEYURL}<br /><br />Mit freundlichen Grüßen<br />{ADMINNAME} ({ADMINEMAIL})<br /><br />Keine weiteren Erinnerungen: {OPTOUTURL}',
  confirm_subj: 'Teilnahmebestätigung: {SURVEYNAME}', confirm: 'Guten Tag {FIRSTNAME},<br /><br />vielen Dank für Ihre Teilnahme an der Umfrage „{SURVEYNAME}“.<br /><br />Mit freundlichen Grüßen<br />{ADMINNAME}',
  register_subj: 'Registrierung zur Umfrage: {SURVEYNAME}', register: 'Guten Tag {FIRSTNAME},<br /><br />vielen Dank für Ihre Registrierung. Hier geht es zur Umfrage:<br />{SURVEYURL}<br /><br />Mit freundlichen Grüßen<br />{ADMINNAME} ({ADMINEMAIL})',
};

export const example = normalizeTemplate({
  id: 'ocena-zegarka', languages: ['pl', 'en', 'de'],
  title: ['Ocena zegarka', 'Wristwatch review', 'Bewertung einer Armbanduhr'],
  description: ['Przykładowa ankieta wtyczki LimeControlImageRating.', 'Example survey for the LimeControlImageRating plugin.', 'Beispielumfrage für das Plugin LimeControlImageRating.'],
  welcome: ['Oceń projekt zegarka element po elemencie. Zajmie to około minuty.', 'Rate the design of a wristwatch, one element at a time. It takes about a minute.', 'Bewerten Sie das Design einer Armbanduhr Element für Element. Das dauert etwa eine Minute.'],
  end: ['Dziękujemy za ocenę.', 'Thank you for your rating.', 'Vielen Dank für Ihre Bewertung.'],
  settings: { showxquestions: 'N', showgroupinfo: 'N' },
  emails: { pl: DEFAULT_EMAILS.pl, en: DEFAULT_EMAILS.en, de: mailDe },
  groups: [
    { title: ['Wygląd', 'Design', 'Design'], questions: [{
      code: 'LOOK', type: 'array', mandatory: true, text: ['Jak podobają Ci się poszczególne elementy zegarka?', 'How do you like the individual elements of the watch?', 'Wie gefallen Ihnen die einzelnen Elemente der Uhr?'],
      subquestions: [
        { code: 'DIAL', text: ['Tarcza i wskazówki', 'Dial and hands', 'Zifferblatt und Zeiger'] },
        { code: 'BEZEL', text: ['Pierścień z podziałką', 'Bezel with scale', 'Lünette mit Skala'] },
        { code: 'CROWN', text: ['Koronka', 'Crown', 'Krone'] },
        { code: 'STRAP', text: ['Skórzany pasek', 'Leather strap', 'Lederarmband'] },
        { code: 'BUCKLE', text: ['Sprzączka', 'Buckle', 'Schließe'] },
        { code: 'WHOLE', text: ['Zegarek jako całość', 'The watch as a whole', 'Die Uhr insgesamt'] },
      ],
      options: rate.map(([code, text]) => ({ code, text })), attributes: { lcir_config: JSON.stringify(config) },
    }] },
    { title: ['Opinia', 'Opinion', 'Meinung'], questions: [
      { code: 'CHANGE', type: 'longtext', text: ['Co warto zmienić w tym zegarku?', 'What would you change about this watch?', 'Was würden Sie an dieser Uhr ändern?'] },
    ] },
  ],
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = fileURLToPath(new URL('./ocena-zegarka.lss', import.meta.url));
  writeFileSync(out, buildLss(example));
  console.log(out);
}
