import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import type { Request } from 'express';
import { authenticate } from '../server/auth.ts';
import { loadConfig } from '../server/config.ts';
import { DEVICE_IDLE_DAYS, DeviceKeys, isDeviceToken } from '../server/devices.ts';

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'lc-devices-'));
const DAY = 24 * 60 * 60_000;

test('klucz urządzenia: rejestracja, weryfikacja po restarcie, na dysku tylko skrót', () => {
  const dir = tempDir();
  const keys = new DeviceKeys(dir);
  const created = keys.register();
  assert.ok(created);
  assert.ok(isDeviceToken(created.token));
  assert.match(created.uid, /^device:/);
  assert.equal(keys.verify(created.token), created.uid);
  const onDisk = fs.readFileSync(path.join(dir, 'devices.json'), 'utf8');
  assert.equal(onDisk.includes(created.token), false);
  assert.equal(onDisk.includes(created.token.slice(4)), false);
  // Nowa instancja (restart serwera) czyta ten sam plik.
  assert.equal(new DeviceKeys(dir).verify(created.token), created.uid);
  assert.equal(keys.verify(`${created.token.slice(0, -1)}x`), null);
  assert.equal(keys.verify('lcd_short'), null);
});

test('klucz urządzenia: odłączenie usuwa klucz', () => {
  const keys = new DeviceKeys(tempDir());
  const created = keys.register()!;
  assert.equal(keys.revoke(created.token), created.uid);
  assert.equal(keys.verify(created.token), null);
  assert.equal(keys.revoke(created.token), null);
});

test('klucz urządzenia: nieużywany i bez zadań wygasa, z zadaniami zostaje', () => {
  let now = Date.UTC(2026, 0, 1);
  const keys = new DeviceKeys(tempDir(), () => now);
  const idle = keys.register()!;
  const withJobs = keys.register()!;
  now += (DEVICE_IDLE_DAYS - 1) * DAY;
  const active = keys.register()!;
  now += 2 * DAY;
  assert.equal(keys.purge((uid) => uid === withJobs.uid), 1);
  assert.equal(keys.verify(idle.token), null);
  assert.equal(keys.verify(withJobs.token), withJobs.uid);
  assert.equal(keys.verify(active.token), active.uid);
});

test('uwierzytelnianie: klucz urządzenia tylko w usłudze z DEVICE_KEYS=1', async () => {
  const root = tempDir();
  fs.writeFileSync(path.join(root, 'firebase-applet-config.json'), JSON.stringify({ apiKey: 'test-web-api-key' }));
  const on = loadConfig(root, { DEVICE_KEYS: '1' });
  const off = loadConfig(root, {});
  assert.equal(on.deviceKeys, true);
  assert.equal(off.deviceKeys, false);
  assert.equal(loadConfig(tempDir(), { DEVICE_KEYS: '1' }).deviceKeys, false, 'instalacja własna (local) nie ma kluczy urządzeń');

  const keys = new DeviceKeys(on.dataDir);
  const created = keys.register()!;
  const req = { headers: { authorization: `Bearer ${created.token}` } } as unknown as Request;
  assert.equal(await authenticate(req, on, keys), created.uid);
  // Wyłączone klucze urządzeń: token nie trafia nawet do weryfikacji Firebase.
  assert.equal(await authenticate(req, off, keys), null);
});
