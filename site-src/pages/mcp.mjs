// Karta wtyczki LimeControl MCP (LimeControlMcp) w katalogu wtyczek: odczyt ankiet i statystyk oraz szkice ankiet przez systemy AI.
// Pliki do pobrania leżą w site/mcp/: ZIP, SHA256SUMS, pl.md, en.md, de.md i zrzut panelu.
// Przy nowym wydaniu: podmień te pliki, potem zaktualizuj releases/mcp.json.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { esc } from '../chrome.mjs';

export const mcpRelease = JSON.parse(readFileSync(new URL('../releases/mcp.json', import.meta.url), 'utf8'));

const siteDir = new URL('../../site/', import.meta.url);
const dir = mcpRelease.dir;
export const mcpZip = `${dir}/${mcpRelease.file}`;
const guideUrl = (lang) => `${dir}/${lang}.md`;
const sumsUrl = `${dir}/SHA256SUMS`;

/** Paczka musi leżeć w site/ i zgadzać się z sumą w JSON oraz w SHA256SUMS — inaczej build się zatrzymuje. */
export function assertMcpFiles() {
  const file = new URL(`.${mcpZip}`, siteDir);
  if (!existsSync(file)) throw new Error(`MCP plugin package missing: ${mcpRelease.file}`);
  const digest = createHash('sha256').update(readFileSync(file)).digest('hex');
  if (digest !== mcpRelease.sha256) throw new Error(`${mcpRelease.file} does not match its SHA-256`);
  for (const extra of [sumsUrl, ...['pl', 'en', 'de'].map(guideUrl)]) {
    if (!existsSync(new URL(`.${extra}`, siteDir))) throw new Error(`MCP plugin release file missing: ${extra}`);
  }
  if (!readFileSync(new URL(`.${sumsUrl}`, siteDir), 'utf8').includes(`${digest}  ${mcpRelease.file}`)) {
    throw new Error('MCP plugin SHA256SUMS is out of date');
  }
}

/** Karta w katalogu wtyczek (site-src/pages/plugins.mjs). */
export const mcpCard = {
  id: 'LimeControlMcp',
  group: 'open',
  kind: 'plugin',
  title: {
    pl: 'Połączenie z systemami AI (serwer MCP)',
    en: 'Connection to AI systems (MCP server)',
    de: 'Anbindung an KI-Systeme (MCP-Server)',
  },
  lead: {
    pl: 'Asystent lub agent AI, także wewnętrzny, odczytuje ankiety i statystyki prosto z LimeSurvey, a za Twoją zgodą przygotowuje szkice ankiet. Dostaje własny token zamiast hasła administratora.',
    en: 'An AI assistant or agent, including an internal one, reads surveys and statistics straight from LimeSurvey and, with your consent, prepares draft surveys. It gets its own token instead of an administrator password.',
    de: 'Ein KI-Assistent oder KI-Agent, auch ein interner, liest Umfragen und Statistiken direkt aus LimeSurvey und bereitet mit Ihrer Erlaubnis Umfrageentwürfe vor. Er erhält ein eigenes Token statt eines Administratorpassworts.',
  },
  points: {
    pl: ['Token otwiera tylko wskazane ankiety, na jednym z czterech poziomów odczytu', 'Szkice za osobną zgodą; ankietę zawsze aktywuje człowiek', 'Nie zwraca kodów uczestników, adresów IP, plików ani pytań szyfrowanych'],
    en: ['A token opens only the selected surveys, at one of four reading levels', 'Drafts need a separate consent; a person always activates the survey', 'Never returns participant codes, IP addresses, files or encrypted questions'],
    de: ['Ein Token öffnet nur ausgewählte Umfragen auf einer von vier Lesestufen', 'Entwürfe nur mit gesonderter Erlaubnis; aktiviert wird immer von einem Menschen', 'Gibt nie Teilnehmercodes, IP-Adressen, Dateien oder verschlüsselte Fragen zurück'],
  },
  where: {
    pl: 'LimeSurvey CE 6.15+ lub 7.10+; klient MCP z własnym nagłówkiem HTTP, bez OAuth',
    en: 'LimeSurvey CE 6.15+ or 7.10+; an MCP client with custom HTTP headers, no OAuth',
    de: 'LimeSurvey CE ab 6.15 oder ab 7.10; MCP-Client mit eigenen HTTP-Headern, ohne OAuth',
  },
};

const S = {
  pl: { h: 'Wersja', early: 'wczesne wydanie', tested: 'Sprawdzone na LimeSurvey CE', license: 'Licencja GPL-2.0 lub nowsza', button: 'Pobierz wtyczkę', guide: 'Instrukcja (PL)', source: 'Kod na GitHubie', sums: 'Suma kontrolna SHA-256', allSums: 'Plik SHA256SUMS' },
  en: { h: 'Version', early: 'early release', tested: 'Tested on LimeSurvey CE', license: 'GPL-2.0-or-later licence', button: 'Download the plugin', guide: 'Guide (EN)', source: 'Code on GitHub', sums: 'SHA-256 checksum', allSums: 'SHA256SUMS file' },
  de: { h: 'Version', early: 'frühe Version', tested: 'Getestet mit LimeSurvey CE', license: 'Lizenz GPL-2.0 oder neuer', button: 'Plugin herunterladen', guide: 'Anleitung (DE)', source: 'Code auf GitHub', sums: 'SHA-256-Prüfsumme', allSums: 'Datei SHA256SUMS' },
};

/** Panel pobierania na karcie. */
export function mcpPanel(lang) {
  const s = S[lang];
  const r = mcpRelease;
  return `<div class="pcard-downloads">
              <p class="pcard-version">${s.h} ${esc(r.version)} (${s.early})</p>
              <p>${s.tested} ${r.qualifiedOn.map(esc).join(', ')} · PHP ${esc(r.php)} · ${s.license}</p>
              <div class="hero-cta"><a class="btn btn-primary" href="${mcpZip}" download>${s.button} (ZIP)</a>
                <a class="btn btn-ghost" href="${guideUrl(lang)}">${s.guide}</a>
                <a class="btn btn-ghost" href="${r.repository}">${s.source}</a></div>
              <details><summary>${s.sums}</summary>
                <dl><dt>${esc(r.file)}</dt><dd><code>${esc(r.sha256)}</code></dd></dl>
                <a href="${sumsUrl}">${s.allSums}</a>
              </details>
            </div>`;
}
