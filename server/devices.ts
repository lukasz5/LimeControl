/**
 * Anonimowe klucze urządzeń — połączenie aplikacji mobilnej z usługą app.limecontrol.eu bez konta.
 *
 * Aplikacja mobilna nie loguje się kontem Google. Jednym przyciskiem prosi serwer o klucz urządzenia
 * (POST /api/devices); serwer zwraca losowy klucz `lcd_…`, a u siebie zapisuje tylko jego skrót
 * SHA-256, datę utworzenia i ostatniego użycia. Klucz wyznacza właściciela zadań harmonogramu
 * (uid `device:<id>`). Odłączenie w aplikacji usuwa klucz i zadania tego urządzenia; klucz nieużywany
 * dłużej niż {@link DEVICE_IDLE_DAYS} dni i bez zadań wygasa sam.
 *
 * Włączane zmienną DEVICE_KEYS=1 (domyślnie wyłączone — własna instalacja ma klucz dostępu).
 */
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const DEVICE_TOKEN_PREFIX = 'lcd_';
export const DEVICE_UID_PREFIX = 'device:';
export const DEVICE_IDLE_DAYS = 180;
/** Górna granica liczby urządzeń — chroni plik i pamięć przed masową rejestracją. */
export const MAX_DEVICES = 50_000;
/** Ostatnie użycie zapisujemy najwyżej raz na godzinę (bez zapisu pliku przy każdym zapytaniu). */
const TOUCH_INTERVAL_MS = 60 * 60_000;

interface DeviceRecord {
  id: string;
  hash: string;
  createdAt: string;
  lastSeenAt: string;
}

function hashToken(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

export function isDeviceToken(token: string): boolean {
  return token.startsWith(DEVICE_TOKEN_PREFIX) && /^lcd_[A-Za-z0-9_-]{40,64}$/.test(token);
}

export function isDeviceUid(uid: string): boolean {
  return uid.startsWith(DEVICE_UID_PREFIX);
}

export class DeviceKeys {
  private readonly file: string;
  private records: DeviceRecord[] | null = null;
  private byHash = new Map<string, DeviceRecord>();

  constructor(
    dataDir: string,
    private readonly now: () => number = Date.now
  ) {
    this.file = path.join(dataDir, 'devices.json');
  }

  private load(): DeviceRecord[] {
    if (this.records) return this.records;
    let records: DeviceRecord[] = [];
    try {
      const parsed = JSON.parse(fs.readFileSync(this.file, 'utf8')) as { devices?: unknown };
      if (Array.isArray(parsed.devices)) {
        records = parsed.devices.filter(
          (d): d is DeviceRecord =>
            !!d && typeof d === 'object' && typeof (d as DeviceRecord).id === 'string' && typeof (d as DeviceRecord).hash === 'string'
        );
      }
    } catch {
      records = [];
    }
    this.records = records;
    this.byHash = new Map(records.map((r) => [r.hash, r]));
    return records;
  }

  private save(): void {
    const records = this.load();
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify({ devices: records }), { mode: 0o600 });
    fs.renameSync(tmp, this.file);
  }

  count(): number {
    return this.load().length;
  }

  /** Nowy klucz urządzenia. Zwraca null, gdy osiągnięto limit urządzeń. */
  register(): { token: string; uid: string } | null {
    const records = this.load();
    if (records.length >= MAX_DEVICES) return null;
    const token = `${DEVICE_TOKEN_PREFIX}${randomBytes(32).toString('base64url')}`;
    const id = randomBytes(12).toString('base64url');
    const at = new Date(this.now()).toISOString();
    const record: DeviceRecord = { id, hash: hashToken(token), createdAt: at, lastSeenAt: at };
    records.push(record);
    this.byHash.set(record.hash, record);
    this.save();
    return { token, uid: `${DEVICE_UID_PREFIX}${id}` };
  }

  /** uid urządzenia dla ważnego klucza albo null. */
  verify(token: string): string | null {
    if (!isDeviceToken(token)) return null;
    this.load();
    const record = this.byHash.get(hashToken(token));
    if (!record) return null;
    const now = this.now();
    if (now - Date.parse(record.lastSeenAt) > TOUCH_INTERVAL_MS) {
      record.lastSeenAt = new Date(now).toISOString();
      try {
        this.save();
      } catch {
        // brak zapisu daty użycia nie blokuje zapytania
      }
    }
    return `${DEVICE_UID_PREFIX}${record.id}`;
  }

  /** Usuwa klucz; zwraca uid usuniętego urządzenia albo null. */
  revoke(token: string): string | null {
    if (!isDeviceToken(token)) return null;
    const records = this.load();
    const hash = hashToken(token);
    const index = records.findIndex((r) => r.hash === hash);
    if (index < 0) return null;
    const [record] = records.splice(index, 1);
    this.byHash.delete(hash);
    this.save();
    return `${DEVICE_UID_PREFIX}${record.id}`;
  }

  /** Usuwa urządzenia nieużywane dłużej niż DEVICE_IDLE_DAYS, które nie mają zadań. Zwraca liczbę usuniętych. */
  purge(hasJobs: (uid: string) => boolean): number {
    const records = this.load();
    const cutoff = this.now() - DEVICE_IDLE_DAYS * 24 * 60 * 60_000;
    const keep = records.filter((r) => Date.parse(r.lastSeenAt) >= cutoff || hasJobs(`${DEVICE_UID_PREFIX}${r.id}`));
    const removed = records.length - keep.length;
    if (removed > 0) {
      this.records = keep;
      this.byHash = new Map(keep.map((r) => [r.hash, r]));
      this.save();
    }
    return removed;
  }
}
