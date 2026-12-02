import { storageGet, storageRemove, storageSet } from './storage';

/**
 * Połączenie aplikacji mobilnej z serwerem LimeControl (opcjonalne).
 * Serwer dodaje to, czego samo urządzenie nie zapewni: harmonogram działający pod nieobecność
 * użytkownika i przekaźnik. Zapisywany jest wyłącznie adres — klucz dostępu obsługuje tryb local.
 */
const KEY_SERVER = 'limecontrol_server_url_v1';

/**
 * Serwer LimeControl prowadzony przez wydawcę aplikacji. Aplikacja łączy się z nim jednym przyciskiem,
 * bez konta: serwer wydaje anonimowy klucz urządzenia (server/devices.ts).
 */
export const HOSTED_SERVER_URL = 'https://app.limecontrol.eu';

/** Prefiks klucza urządzenia wydanego przez usługę (zgodny z server/devices.ts). */
export const DEVICE_KEY_PREFIX = 'lcd_';

export interface ServerInfo {
  authMode: 'local' | 'firebase';
  /** Czy serwer wydaje klucze urządzeń aplikacji mobilnej (usługa app.limecontrol.eu). */
  deviceKeys: boolean;
  version: string;
}

export function isHostedServer(url: string | null | undefined): boolean {
  return !!url && normalizeServerUrl(url) === HOSTED_SERVER_URL;
}

/** Sprowadza wpisany adres do postaci https://host[:port] (http tylko dla sieci lokalnej i testów). */
export function normalizeServerUrl(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  const hasHttpScheme = /^https?:\/\//i.test(raw);
  // Inny protokół (ftp://, file:// …) to pomyłka, a nie nazwa hosta.
  if (!hasHttpScheme && /^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) return null;
  const withScheme = hasHttpScheme ? raw : `https://${raw}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    if (!url.hostname) return null;
    return `${url.protocol}//${url.host}`;
  } catch {
    return null;
  }
}

export async function getServerUrl(): Promise<string | null> {
  const stored = await storageGet(KEY_SERVER);
  return stored ? normalizeServerUrl(stored) : null;
}

export async function setServerUrl(url: string | null): Promise<void> {
  if (url) await storageSet(KEY_SERVER, url);
  else await storageRemove(KEY_SERVER);
}

/** Sprawdza, czy pod adresem działa serwer LimeControl, i zwraca jego tryb logowania. */
export async function probeServer(url: string): Promise<ServerInfo> {
  const res = await fetch(`${url}/api/config`, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { authMode?: unknown; deviceKeys?: unknown; version?: unknown };
  if (data.authMode !== 'local' && data.authMode !== 'firebase') throw new Error('not-limecontrol');
  return {
    authMode: data.authMode,
    deviceKeys: data.deviceKeys === true,
    version: typeof data.version === 'string' ? data.version : '',
  };
}

async function errorFrom(res: Response): Promise<Error> {
  try {
    const data = (await res.json()) as { error?: unknown };
    if (typeof data.error === 'string' && data.error) return new Error(data.error);
  } catch {
    // odpowiedź bez JSON-a
  }
  return new Error(`HTTP ${res.status}`);
}

/** Prosi serwer o nowy klucz urządzenia (bez konta). */
export async function registerDevice(url: string, lang: string): Promise<string> {
  const res = await fetch(`${url}/api/devices`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'X-LimeControl-Lang': lang },
  });
  if (!res.ok) throw await errorFrom(res);
  const data = (await res.json()) as { token?: unknown };
  if (typeof data.token !== 'string' || !data.token.startsWith(DEVICE_KEY_PREFIX)) throw new Error('not-limecontrol');
  return data.token;
}

/** Usuwa klucz urządzenia na serwerze razem z zadaniami harmonogramu tego urządzenia. */
export async function revokeDevice(url: string, token: string): Promise<void> {
  const res = await fetch(`${url}/api/devices/current`, {
    method: 'DELETE',
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
  });
  if (!res.ok && res.status !== 401) throw await errorFrom(res);
}

export type ServerConnectResult =
  /** Własna instalacja: aplikacja poprosi o klucz dostępu po ponownym uruchomieniu. */
  | { kind: 'access-key' }
  /** Usługa: serwer wydał klucz urządzenia, logowanie nie jest potrzebne. */
  | { kind: 'device'; token: string };

/**
 * Łączy z serwerem LimeControl: własna instalacja (klucz dostępu) albo serwer wydający klucze urządzeń.
 * Rzuca Error('needs-account'), gdy serwer wymaga konta Google i nie wydaje kluczy urządzeń.
 */
export async function connectServer(url: string, lang: string): Promise<ServerConnectResult> {
  const info = await probeServer(url);
  if (info.authMode === 'local') return { kind: 'access-key' };
  if (!info.deviceKeys) throw new Error('needs-account');
  return { kind: 'device', token: await registerDevice(url, lang) };
}
