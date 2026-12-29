import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build as buildThemes } from '../../limesurvey-themes/build.mjs';
import { build as buildTemplates } from '../build.mjs';

const REPO = fileURLToPath(new URL('../../', import.meta.url));

/** Katalog tymczasowy z plikami, których build nie może ruszyć, i z pozostałością po poprzednim buildzie. */
function sandbox(t, { keep, stale }) {
  const dir = mkdtempSync(join(tmpdir(), 'limecontrol-build-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const path of [...keep, ...stale]) {
    mkdirSync(join(dir, path, '..'), { recursive: true });
    writeFileSync(join(dir, path), 'x');
  }
  return {
    dir,
    check() {
      for (const path of keep) assert.equal(readFileSync(join(dir, path), 'utf8'), 'x', `${path} zostaje bez zmian`);
      for (const path of stale) assert.equal(existsSync(join(dir, path)), false, `${path} jest usunięty`);
    },
  };
}

test('szablony: build zapisuje do podanych katalogów i czyści tylko swoje podkatalogi', (t) => {
  const site = sandbox(t, { keep: ['index.html', 'ankiety/index.html'], stale: ['ankiety/pobierz/stary.lss'] });
  const app = sandbox(t, { keep: ['favicon.ico'], stale: ['szablony-ankiet/stary.lss'] });
  const { catalog } = buildTemplates({ quiet: true, siteDir: site.dir, appDir: app.dir });
  site.check();
  app.check();
  const files = [...catalog.templates.map((e) => e.file), 'catalog.json'].sort();
  assert.deepEqual(readdirSync(join(app.dir, 'szablony-ankiet')).sort(), files);
  for (const file of files) {
    const built = readFileSync(join(app.dir, 'szablony-ankiet', file));
    assert.ok(built.equals(readFileSync(join(site.dir, 'ankiety', file === 'catalog.json' ? file : `pobierz/${file}`))), `${file}: strona i aplikacja dostają ten sam plik`);
    assert.ok(built.equals(readFileSync(join(REPO, 'public/szablony-ankiet', file))), `${file}: zgodny z plikiem w repozytorium`);
  }
  assert.ok(existsSync(join(site.dir, 'ankiety/pobierz/limecontrol-szablony-ankiet.zip')));
});

test('szablony: appDir null pomija kopię dla aplikacji', (t) => {
  const site = sandbox(t, { keep: ['index.html'], stale: [] });
  buildTemplates({ quiet: true, siteDir: site.dir, appDir: null });
  site.check();
  assert.deepEqual(readdirSync(site.dir).sort(), ['ankiety', 'index.html']);
});

test('motywy: build zapisuje do podanego katalogu i czyści tylko szablony/', (t) => {
  const site = sandbox(t, { keep: ['index.html', 'ankiety/index.html'], stale: ['szablony/pobierz/stary.zip'] });
  const { cfg } = buildThemes({ quiet: true, siteDir: site.dir });
  site.check();
  for (const variant of ['ls6', 'ls7']) {
    for (const { id } of cfg.themes) assert.ok(existsSync(join(site.dir, `szablony/pobierz/${variant}/lc_${id}.zip`)), `${variant}/lc_${id}.zip`);
  }
  assert.ok(existsSync(join(site.dir, 'szablony/pobierz/LimeControlBranding.zip')));
  assert.ok(existsSync(join(site.dir, 'szablony/fonts/specimens.css')));
});

test('build przerywa pracę, gdy katalog wyjściowy nie istnieje albo jest pusty', (t) => {
  const { dir } = sandbox(t, { keep: ['index.html'], stale: [] });
  const missing = join(dir, 'literowka');
  for (const run of [
    () => buildThemes({ quiet: true, siteDir: missing }),
    () => buildTemplates({ quiet: true, siteDir: missing, appDir: null }),
    () => buildTemplates({ quiet: true, siteDir: dir, appDir: missing }),
  ]) assert.throws(run, /nie istnieje/);
  for (const siteDir of ['', null]) {
    assert.throws(() => buildThemes({ quiet: true, siteDir }), /siteDir/);
    assert.throws(() => buildTemplates({ quiet: true, siteDir, appDir: null }), /siteDir/);
  }
  assert.deepEqual(readdirSync(dir), ['index.html']);
});
