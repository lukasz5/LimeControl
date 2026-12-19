// Paczki wtyczek StrefaAnkiet dla LimeSurvey, serwowane z site/strefaankiet/.
// Źródło: repozytorium strefaankiet.pl, packages/limesurvey-suite (php bin/build.php).
// Przy nowym wydaniu: skopiuj ZIP-y, SHA256SUMS i README (pl.md, en.md), potem zaktualizuj releases/strefa-suite.json.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { esc } from '../chrome.mjs';

export const strefaSuiteRelease = JSON.parse(readFileSync(new URL('../releases/strefa-suite.json', import.meta.url), 'utf8'));

const siteDir = new URL('../../site/', import.meta.url);

/** Każda paczka musi leżeć w site/ i zgadzać się z sumą w JSON — inaczej build się zatrzymuje. */
export function assertStrefaSuiteFiles() {
  const r = strefaSuiteRelease;
  for (const [key, asset] of Object.entries(r.assets)) {
    const file = new URL(`.${r.dir}/${asset.file}`, siteDir);
    if (!existsSync(file)) throw new Error(`StrefaAnkiet package ${key} missing: ${asset.file}`);
    const digest = createHash('sha256').update(readFileSync(file)).digest('hex');
    if (digest !== asset.sha256) throw new Error(`StrefaAnkiet package ${asset.file} does not match its SHA-256`);
  }
  for (const extra of ['SHA256SUMS', 'pl.md', 'en.md']) {
    if (!existsSync(new URL(`.${r.dir}/${extra}`, siteDir))) throw new Error(`StrefaAnkiet release file missing: ${extra}`);
  }
}

const copy = {
  pl: {
    version: 'Wersja', tested: 'Sprawdzone na LimeSurvey CE', download: 'Pobierz wtyczkę', downloadTool: 'Pobierz konwertery',
    guide: 'Instrukcja', sums: 'Suma kontrolna SHA-256', allSums: 'Plik SHA256SUMS', license: 'Licencja GPL-2.0 lub nowsza',
    install: 'Wgraj ZIP w menedżerze wtyczek LimeSurvey (Konfiguracja → Wtyczki → Prześlij i zainstaluj) i aktywuj.',
    installTool: 'Rozpakuj i uruchom <code>php bin/convert.php</code> (PHP 8.1+). Nie instaluje się w LimeSurvey.',
    needsAccount: 'Do działania potrzebne jest konto StrefaAnkiet; klucze ustawiasz po stronie serwera LimeSurvey.',
  },
  en: {
    version: 'Version', tested: 'Tested on LimeSurvey CE', download: 'Download plugin', downloadTool: 'Download converters',
    guide: 'Guide', sums: 'SHA-256 checksum', allSums: 'SHA256SUMS file', license: 'GPL-2.0-or-later licence',
    install: 'Upload the ZIP in LimeSurvey Plugin Manager (Configuration → Plugins → Upload & install) and activate it.',
    installTool: 'Unzip and run <code>php bin/convert.php</code> (PHP 8.1+). It is not installed in LimeSurvey.',
    needsAccount: 'Requires a StrefaAnkiet account; you set the keys on the LimeSurvey server.',
  },
  de: {
    version: 'Version', tested: 'Getestet mit LimeSurvey CE', download: 'Plugin herunterladen', downloadTool: 'Konverter herunterladen',
    guide: 'Anleitung (EN)', sums: 'SHA-256-Prüfsumme', allSums: 'Datei SHA256SUMS', license: 'Lizenz GPL-2.0 oder neuer',
    install: 'Laden Sie die ZIP-Datei im LimeSurvey-Plugin-Manager hoch (Konfiguration → Plugins → Hochladen & installieren) und aktivieren Sie sie.',
    installTool: 'Entpacken und <code>php bin/convert.php</code> ausführen (PHP 8.1+). Wird nicht in LimeSurvey installiert.',
    needsAccount: 'Erfordert ein StrefaAnkiet-Konto; die Schlüssel legen Sie auf dem LimeSurvey-Server fest.',
  },
};

/** Adres instrukcji w języku strony; niemiecka strona dostaje angielską. */
export function strefaGuideUrl(lang) {
  return `${strefaSuiteRelease.dir}/${lang === 'pl' ? 'pl' : 'en'}.md`;
}

export function strefaSumsUrl() {
  return `${strefaSuiteRelease.dir}/SHA256SUMS`;
}

export function strefaAssetUrl(key) {
  const r = strefaSuiteRelease;
  if (!r.assets[key]) throw new Error(`Unknown StrefaAnkiet package ${key}`);
  return `${r.dir}/${r.assets[key].file}`;
}

/**
 * Panel pobierania jednej wtyczki z pakietu StrefaAnkiet.
 * @param {string} key klucz w releases/strefa-suite.json
 * @param {'pl'|'en'|'de'} lang
 * @param {{ account?: boolean, tool?: boolean }} [opts]
 */
export function strefaPanel(key, lang, opts = {}) {
  const r = strefaSuiteRelease;
  const s = copy[lang];
  const asset = r.assets[key];
  return `<div class="pcard-downloads">
              <p class="pcard-version">${s.version} ${esc(r.version)}</p>
              <p>${s.tested} ${r.qualifiedOn.map(esc).join(', ')} · PHP ${esc(r.php)}+ · ${s.license}</p>
              <p>${opts.tool ? s.installTool : s.install}${opts.account ? ` ${s.needsAccount}` : ''}</p>
              <div class="hero-cta"><a class="btn btn-primary" href="${esc(strefaAssetUrl(key))}" download>${opts.tool ? s.downloadTool : s.download} (ZIP)</a>
                <a class="btn btn-ghost" href="${esc(strefaGuideUrl(lang))}">${s.guide}</a></div>
              <details><summary>${s.sums}</summary>
                <dl><dt>${esc(asset.file)}</dt><dd><code>${esc(asset.sha256)}</code></dd></dl>
                <a href="${esc(strefaSumsUrl())}">${s.allSums}</a>
              </details>
            </div>`;
}
