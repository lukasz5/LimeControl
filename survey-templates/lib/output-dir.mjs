import { mkdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Domyślny katalog paczek: dist-packages/ w katalogu repozytorium (poza kontrolą wersji). Tworzy go, gdy nie istnieje. */
export function packagesDir() {
  const dir = fileURLToPath(new URL('../../dist-packages', import.meta.url));
  mkdirSync(dir, { recursive: true });
  return dir;
}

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
