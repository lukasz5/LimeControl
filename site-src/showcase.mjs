// Zrzuty pokazowe motywów i wtyczki LimeControlImageRating: limesurvey-themes/previews/<nazwa>-<lang>-showcase.{jpg,webp}
// → site/szablony/img/. Używają ich strony motywów i wtyczek; wymiary czytamy z plików JPG, bo zależą od języka.
import { copyFileSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const PREVIEWS = join(REPO, 'limesurvey-themes', 'previews');
const PLUGIN = join(REPO, 'limesurvey-themes', 'plugin');
const EXAMPLE = join(PLUGIN, 'tests', 'image-rating', 'example', 'ocena-zegarka.lss');

/** Przykładowa ankieta PL/EN/DE wtyczki LimeControlImageRating. */
export const imageRatingExample = '/szablony/pobierz/ocena-zegarka.lss';
export const imageRatingZip = '/szablony/pobierz/LimeControlImageRating.zip';
export const imageRatingVersion = readFileSync(join(PLUGIN, 'LimeControlImageRating', 'config.xml'), 'utf8').match(/<version>([^<]+)<\/version>/)[1];

function jpegSize(file) {
  const data = readFileSync(file);
  for (let i = 2; i < data.length;) {
    const marker = data[i + 1];
    if (marker >= 0xc0 && marker <= 0xc3) return { height: data.readUInt16BE(i + 5), width: data.readUInt16BE(i + 7) };
    i += 2 + data.readUInt16BE(i + 2);
  }
  throw new Error(`${file}: nie można odczytać wymiarów JPG`);
}

/** @returns {{ jpg: string, webp: string, width: number, height: number }} adresy i wymiary zrzutu */
export function showcase(name, lang) {
  const base = `${name}-${lang}-showcase`;
  if (!existsSync(join(PREVIEWS, `${base}.webp`))) throw new Error(`Brak zrzutu previews/${base}.webp`);
  return { jpg: `/szablony/img/${base}.jpg`, webp: `/szablony/img/${base}.webp`, ...jpegSize(join(PREVIEWS, `${base}.jpg`)) };
}

/** Kopiuje zrzuty i przykładową ankietę do site/ (po limesurvey-themes/build.mjs, które czyści site/szablony/). */
export function copyShowcase(site) {
  for (const file of readdirSync(PREVIEWS).filter((f) => /-showcase\.(jpg|webp)$/.test(f))) copyFileSync(join(PREVIEWS, file), join(site, 'szablony', 'img', file));
  copyFileSync(EXAMPLE, join(site, imageRatingExample));
}
