// Karta wtyczki LimeControlParticipantsExport w katalogu wtyczek: uczestnicy wielu ankiet w jednym pliku.
// Pliki do pobrania leżą w site/participants-export/ (ZIP, SHA256SUMS i instrukcje); tworzy je polecenie
// `python3 scripts/package.py --site <repo>/site/participants-export` w katalogu wtyczki.
// Przy nowym wydaniu uruchom je, potem zaktualizuj releases/participants-export.json.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { esc } from '../chrome.mjs';

export const participantsExportRelease = JSON.parse(readFileSync(new URL('../releases/participants-export.json', import.meta.url), 'utf8'));

const siteDir = new URL('../../site/', import.meta.url);
const { dir } = participantsExportRelease;
export const participantsExportZip = `${dir}/${participantsExportRelease.file}`;
const guideUrl = (lang) => `${dir}/${lang}.md`;
const sumsUrl = `${dir}/SHA256SUMS`;

/** Paczka musi leżeć w site/ i zgadzać się z sumą w JSON oraz w SHA256SUMS — inaczej build się zatrzymuje. */
export function assertParticipantsExportFiles() {
  const file = new URL(`.${participantsExportZip}`, siteDir);
  if (!existsSync(file)) throw new Error(`Participants export package missing: ${participantsExportRelease.file}`);
  const digest = createHash('sha256').update(readFileSync(file)).digest('hex');
  if (digest !== participantsExportRelease.sha256) throw new Error(`${participantsExportRelease.file} does not match its SHA-256`);
  for (const extra of [sumsUrl, ...['pl', 'en', 'fr', 'de'].map(guideUrl)]) {
    if (!existsSync(new URL(`.${extra}`, siteDir))) throw new Error(`Participants export release file missing: ${extra}`);
  }
  if (!readFileSync(new URL(`.${sumsUrl}`, siteDir), 'utf8').includes(`${digest}  ${participantsExportRelease.file}`)) {
    throw new Error('Participants export SHA256SUMS is out of date');
  }
}

/** Karta w katalogu wtyczek (site-src/pages/plugins.mjs). */
export const participantsExportCard = {
  id: 'LimeControlParticipantsExport',
  group: 'open',
  kind: 'plugin',
  title: {
    pl: 'Eksport uczestników wielu ankiet',
    en: 'Participant export from many surveys',
    de: 'Teilnehmerexport aus mehreren Umfragen',
  },
  lead: {
    pl: 'LimeSurvey eksportuje uczestników osobno dla każdej ankiety. Ta wtyczka zapisuje listy z wielu ankiet w jednym pliku Excel lub CSV, z ID i tytułem ankiety w każdym wierszu.',
    en: 'LimeSurvey exports participants one survey at a time. This plugin writes the lists of many surveys to one Excel or CSV file, with the survey ID and title in every row.',
    de: 'LimeSurvey exportiert Teilnehmer für jede Umfrage einzeln. Dieses Plugin schreibt die Listen mehrerer Umfragen in eine Excel- oder CSV-Datei, mit ID und Titel der Umfrage in jeder Zeile.',
  },
  points: {
    pl: ['Atrybuty z takim samym opisem trafiają do jednej kolumny, nawet jeśli w każdej ankiecie mają inny numer', 'Filtry ukończenia, zaproszenia i języka oraz wybór kolumn', 'Tylko ankiety, w których użytkownik ma prawo eksportu uczestników; odczytuje też pola zaszyfrowane'],
    en: ['Attributes with the same description share a column, even if their numbers differ between surveys', 'Filters for completion, invitation and language, and a choice of columns', 'Only surveys whose participants the user may export; encrypted fields are read too'],
    de: ['Attribute mit derselben Beschreibung teilen sich eine Spalte, auch wenn ihre Nummern je Umfrage abweichen', 'Filter nach Abschluss, Einladung und Sprache sowie Auswahl der Spalten', 'Nur Umfragen, deren Teilnehmer der Benutzer exportieren darf; liest auch verschlüsselte Felder'],
  },
  where: {
    pl: 'LimeSurvey CE 6.5+ lub 7.10+; pliki Excel wymagają rozszerzenia PHP zip',
    en: 'LimeSurvey CE 6.5+ or 7.10+; Excel files need the PHP zip extension',
    de: 'LimeSurvey CE ab 6.5 oder ab 7.10; Excel-Dateien benötigen die PHP-Erweiterung zip',
  },
};

const S = {
  pl: { h: 'Wersja', tested: 'Sprawdzone na LimeSurvey CE', license: 'Licencja GPL-2.0 lub nowsza', button: 'Pobierz wtyczkę', guide: 'Instrukcja (PL)', french: 'Instrukcja po francusku', source: 'Kod na GitHubie', sums: 'Suma kontrolna SHA-256', allSums: 'Plik SHA256SUMS' },
  en: { h: 'Version', tested: 'Tested on LimeSurvey CE', license: 'GPL-2.0-or-later licence', button: 'Download the plugin', guide: 'Guide (EN)', french: 'Guide in French', source: 'Code on GitHub', sums: 'SHA-256 checksum', allSums: 'SHA256SUMS file' },
  de: { h: 'Version', tested: 'Getestet mit LimeSurvey CE', license: 'Lizenz GPL-2.0 oder neuer', button: 'Plugin herunterladen', guide: 'Anleitung (DE)', french: 'Anleitung auf Französisch', source: 'Code auf GitHub', sums: 'SHA-256-Prüfsumme', allSums: 'Datei SHA256SUMS' },
};

/** Panel pobierania na karcie. */
export function participantsExportPanel(lang) {
  const s = S[lang];
  const r = participantsExportRelease;
  return `<div class="pcard-downloads">
              <p class="pcard-version">${s.h} ${esc(r.version)}</p>
              <p>${s.tested} ${r.qualifiedOn.map(esc).join(', ')} · PHP ${esc(r.php)} · ${s.license}</p>
              <div class="hero-cta"><a class="btn btn-primary" href="${participantsExportZip}" download>${s.button} (ZIP)</a>
                <a class="btn btn-ghost" href="${guideUrl(lang)}">${s.guide}</a>
                <a class="btn btn-ghost" href="${guideUrl('fr')}" hreflang="fr">${s.french}</a>
                <a class="btn btn-ghost" href="${r.repository}">${s.source}</a></div>
              <details><summary>${s.sums}</summary>
                <dl><dt>${esc(r.file)}</dt><dd><code>${esc(r.sha256)}</code></dd></dl>
                <a href="${sumsUrl}">${s.allSums}</a>
              </details>
            </div>`;
}
