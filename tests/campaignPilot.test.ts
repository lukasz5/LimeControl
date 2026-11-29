import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { once } from 'node:events';
import { createServer, get } from 'node:http';
import express from 'express';
import { mountCampaignPilot, PilotRegister } from '../server/campaignPilot.ts';

const sample = {
  organisationType: 'gmina', organisation: 'Gmina Testowa', email: 'pilot@example.invalid',
  description: 'Przykładowa kampania zbiórki elektroodpadów.', lang: 'pl' as const,
};

test('pilot register preserves receipts across restarts, grants private file access and expires contact details', () => {
  const folder = mkdtempSync(path.join(tmpdir(), 'campaigns-register-'));
  const day = 86_400_000;
  let now = Date.UTC(2026, 0, 1);
  let register = new PilotRegister(folder, () => now);
  try {
    const first = register.save(sample);
    register.close();
    register = new PilotRegister(folder, () => now);
    assert.equal(register.save(sample), first);
    now += day;
    assert.notEqual(register.save(sample), first);
    const file = path.join(folder, 'campaigns-pilot', 'applications.sqlite');
    assert.equal(statSync(file).mode & 0o777, 0o600);
    const reader = new DatabaseSync(file, {readOnly:true});
    try {
      assert.equal(reader.prepare('SELECT count(*) AS n FROM applications').get()?.n, 2);
      now += 179 * day;
      register.purge();
      assert.equal(reader.prepare('SELECT count(*) AS n FROM applications').get()?.n, 1);
      now += day;
      register.purge();
      assert.equal(reader.prepare('SELECT count(*) AS n FROM applications').get()?.n, 0);
    } finally { reader.close(); }
  } finally {
    register.close();
    rmSync(folder, { force: true, recursive: true });
  }
});

test('native form and JSON responses commit once, validate submissions and refuse foreign origins', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'campaigns-form-'));
  const app = express();
  const http = createServer(app);
  const register = new PilotRegister(dir);
  http.listen(0, '127.0.0.1');
  await once(http, 'listening');
  const address = http.address();
  assert.ok(address && typeof address === 'object');
  const origin = 'http://127.0.0.1:' + address.port;
  const endpoint = origin + '/api/campaigns/pilot';
  mountCampaignPilot(app, register, origin);
  const submit = (form: Record<string,string>, headers: Record<string,string> = {}) =>
    fetch(endpoint, { method: 'POST', body: new URLSearchParams(form), headers: { accept: 'application/json', ...headers } });
  try {
    const receipts = await Promise.all([submit(sample), submit(sample)]);
    const first = await receipts[0].json(), again = await receipts[1].json();
    assert.equal(receipts[0].status, 201);
    assert.equal(receipts[1].status, 201);
    assert.equal(first.reference, again.reference);
    assert.match(first.reference, /^[\da-f-]{36}$/);
    const page = await submit({...sample, lang:'de'}, {accept: 'text/html'});
    assert.equal(page.status, 201);
    assert.equal(page.headers.get('content-language'), 'de');
    assert.equal(page.headers.get('cache-control'), 'no-store');
    const html = await page.text();
    assert.match(html, /Ihre Anmeldung zum Pilotprojekt wurde gespeichert/);
    assert.ok(html.includes(first.reference));
    assert.ok(!html.includes(sample.email));
    assert.equal((await submit({...sample, email:'broken'})).status, 422);
    assert.equal((await submit({...sample, website:'filled'})).status, 422);
    assert.equal((await submit({...sample, organisationType:'person'})).status, 422);
    assert.equal((await submit({...sample, description:'tiny'})).status, 422);
    assert.equal((await submit({...sample, description:'x'.repeat(2001)})).status, 422);
    assert.equal((await submit(sample,{origin:'https://example.invalid'})).status, 403);
    const wrongHost = await new Promise<number | undefined>((resolve, reject) => {
      get(endpoint, {headers: {host: 'app.limecontrol.eu'}}, incoming => {
        incoming.resume();
        resolve(incoming.statusCode);
      }).on('error', reject);
    });
    assert.equal(wrongHost, 403);
    assert.equal((await fetch(endpoint)).status, 405);
    assert.equal((await fetch(endpoint,{method:'POST',body:'{}',headers:{'content-type':'application/json'}})).status, 415);
    assert.equal((await submit({...sample, description:'x'.repeat(40_000)})).status, 413);
    const reader = new DatabaseSync(path.join(dir, 'campaigns-pilot', 'applications.sqlite'), {readOnly:true});
    try {
      assert.equal(reader.prepare('SELECT count(*) AS n FROM applications').get()?.n, 1);
      const stored = reader.prepare('SELECT * FROM applications WHERE reference=?').get(first.reference);
      assert.equal(stored?.description, sample.description);
      assert.equal(stored?.email, sample.email);
      assert.ok(!Object.keys(stored || {}).includes('ip'));
    } finally { reader.close(); }
    // A storage error must never produce an acknowledgement or include the submission in logs.
    const originalSave = register.save;
    const logged: string[] = [];
    const originalLog = console.error;
    try {
      register.save = () => { throw new Error(sample.email); };
      console.error = (...args: unknown[]) => { logged.push(args.join(' ')); };
      const unavailable = await submit(sample);
      assert.equal(unavailable.status, 503);
      assert.equal((await unavailable.json()).ok, false);
      assert.ok(logged.length > 0 && !logged.join(' ').includes(sample.email));
    } finally {
      register.save = originalSave;
      console.error = originalLog;
    }
    let rate = 0;
    for (let i = 0; i < 13 && rate !== 429; i++) rate = (await submit(sample)).status;
    assert.equal(rate, 429);
  } finally {
    await new Promise<void>((resolve, reject) => http.close(err => err ? reject(err) : resolve()));
    register.close();
    rmSync(dir, { force: true, recursive: true });
  }
});
