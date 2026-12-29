import { statSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Sprawdza katalog wyjściowy podany do build() i zwraca jego pełną ścieżkę.
 * Buildy kasują w nim swoje podkatalogi, dlatego musi już istnieć: literówka w ścieżce ma przerwać
 * budowanie, a nie założyć pliki w przypadkowym miejscu.
 */
export function outputDir(path, name) {
  if (typeof path !== 'string' || !path.trim()) throw new TypeError(`${name}: podaj ścieżkę do katalogu.`);
  const dir = resolve(path);
  if (!statSync(dir, { throwIfNoEntry: false })?.isDirectory()) throw new Error(`${name}: katalog ${dir} nie istnieje.`);
  return dir;
}
