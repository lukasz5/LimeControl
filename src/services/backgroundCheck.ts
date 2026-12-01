import { registerPlugin } from '@capacitor/core';
import { isNativeApp } from '../platform';
import { locale, t } from '../i18n';
import { buildAppLink } from './appLinks';
import { parseLimeSurveyDate } from './surveyReminders';
import type { InstanceProfile, LimeSurveyItem } from '../types/limesurvey';

/**
 * Sprawdzanie nowych odpowiedzi w tle — tylko aplikacja mobilna, tylko po wyraźnej zgodzie dla profilu.
 *
 * Kod natywny (mobile/ios/App/App/BackgroundCheck.swift, mobile/android/…/BackgroundCheckStore.java)
 * kilka razy dziennie loguje się do LimeSurvey, pobiera liczbę ukończonych odpowiedzi aktywnych ankiet
 * (get_summary) i pokazuje powiadomienie „+N odpowiedzi”. Termin wybiera system (BGTaskScheduler,
 * WorkManager), więc powiadomienia przychodzą z opóźnieniem i nie są gwarantowane.
 *
 * Hasło do zadania w tle jest w pęku kluczy (iOS Keychain, Android Keystore) bez biometrii — inaczej
 * zadanie bez użytkownika nie mogłoby się zalogować. Nie opuszcza urządzenia. Po odrzuceniu hasła przez
 * serwer sprawdzanie się wstrzymuje (żeby nie zablokować konta) i czeka na ponowne włączenie.
 */

/** Najwięcej ankiet sprawdzanych w jednym profilu (system daje zadaniu w tle około 30 sekund). */
export const MAX_WATCHED_SURVEYS = 20;

export type BackgroundCheckError = 'auth' | 'network' | 'server';

export interface BackgroundCheckStatus {
  enabled: boolean;
  /** Wstrzymane po odrzuceniu hasła — trzeba włączyć ponownie. */
  paused?: boolean;
  /** Liczba obserwowanych ankiet. */
  surveys?: number;
  /** Ostatnie sprawdzenie (ms od epoki). */
  lastCheckAt?: number;
  lastError?: BackgroundCheckError;
}

export interface WatchedSurvey {
  sid: number;
  title: string;
  link: string;
}

interface BackgroundTexts {
  title: string;
  bodyOne: string;
  bodyMany: string;
  channel: string;
}

interface ProfilePayload {
  profileId: string;
  profileName?: string;
  link?: string;
  surveys?: WatchedSurvey[];
  texts?: BackgroundTexts;
}

interface BackgroundCheckPlugin {
  enable(options: ProfilePayload & { rpcEndpoint: string; username: string; authPlugin: string; password: string }): Promise<BackgroundCheckStatus>;
  disable(options: { profileId: string }): Promise<BackgroundCheckStatus>;
  update(options: ProfilePayload): Promise<BackgroundCheckStatus>;
  status(options: { profileId: string }): Promise<BackgroundCheckStatus>;
  checkNow(options: { profileId: string; notify?: boolean }): Promise<BackgroundCheckStatus>;
}

const BackgroundCheck = registerPlugin<BackgroundCheckPlugin>('BackgroundCheck');

const DISABLED: BackgroundCheckStatus = { enabled: false };

/** Czy to urządzenie obsługuje sprawdzanie w tle (aplikacja mobilna, połączenie bezpośrednie). */
export function backgroundCheckSupported(profile?: InstanceProfile | null): boolean {
  return isNativeApp() && (!profile || profile.connectionMode !== 'relay');
}

/** Ankiety do obserwowania: aktywne i jeszcze nie zakończone, najwyżej {@link MAX_WATCHED_SURVEYS}. */
export function watchedSurveys(profile: InstanceProfile, surveys: LimeSurveyItem[], now: Date = new Date()): WatchedSurvey[] {
  const utc = profile.limeVersion === 'v7';
  const watched: WatchedSurvey[] = [];
  for (const survey of surveys) {
    const sid = Number(survey.sid);
    if (!Number.isFinite(sid) || survey.active !== 'Y') continue;
    const expires = parseLimeSurveyDate(survey.expires, utc);
    if (expires && expires.getTime() <= now.getTime()) continue;
    watched.push({
      sid,
      title: String(survey.surveyls_title || '').trim() || `#${sid}`,
      link: buildAppLink(profile, sid),
    });
    if (watched.length >= MAX_WATCHED_SURVEYS) break;
  }
  return watched;
}

/** Teksty powiadomienia w bieżącym języku ({0}, {1}, {2} wypełnia kod natywny). */
export function backgroundTexts(): BackgroundTexts {
  return {
    title: t('Nowe odpowiedzi · {0}'),
    bodyOne: t('Ankieta „{0}”: +{1} odpowiedzi.'),
    bodyMany: t('+{0} odpowiedzi w {1} ankietach: {2}.'),
    channel: t('Nowe odpowiedzi'),
  };
}

function payload(profile: InstanceProfile, surveys: LimeSurveyItem[]): ProfilePayload {
  return {
    profileId: profile.id,
    profileName: profile.siteName || profile.name,
    link: buildAppLink(profile),
    surveys: watchedSurveys(profile, surveys),
    texts: backgroundTexts(),
  };
}

/**
 * Włącza sprawdzanie dla profilu: zapisuje hasło w pęku kluczy bez biometrii i od razu zapamiętuje
 * bieżące liczby odpowiedzi (pierwsze powiadomienie pokaże tylko odpowiedzi, które przyjdą później).
 */
export async function enableBackgroundCheck(
  profile: InstanceProfile,
  surveys: LimeSurveyItem[],
  password: string
): Promise<BackgroundCheckStatus> {
  await BackgroundCheck.enable({
    ...payload(profile, surveys),
    rpcEndpoint: profile.rpcEndpoint,
    username: profile.username,
    authPlugin: profile.authPlugin || 'Authdb',
    password,
  });
  return BackgroundCheck.checkNow({ profileId: profile.id, notify: false });
}

/** Wyłącza sprawdzanie i usuwa hasło zadania w tle (brak wpisu nie jest błędem). */
export async function disableBackgroundCheck(profileId: string): Promise<void> {
  if (!isNativeApp()) return;
  try {
    await BackgroundCheck.disable({ profileId });
  } catch {
    // brak wtyczki — nie ma czego usuwać
  }
}

/** Stan sprawdzania profilu. */
export async function backgroundCheckStatus(profileId: string): Promise<BackgroundCheckStatus> {
  if (!isNativeApp()) return DISABLED;
  try {
    return await BackgroundCheck.status({ profileId });
  } catch {
    return DISABLED;
  }
}

/** Po odświeżeniu listy: nowa lista obserwowanych ankiet (gdy sprawdzanie nie jest włączone — nic). */
export async function syncBackgroundCheck(profile: InstanceProfile, surveys: LimeSurveyItem[]): Promise<BackgroundCheckStatus> {
  if (!backgroundCheckSupported(profile)) return DISABLED;
  try {
    return await BackgroundCheck.update(payload(profile, surveys));
  } catch {
    return DISABLED;
  }
}

/** Zgoda systemu na powiadomienia (pyta, jeśli użytkownik jeszcze nie odpowiedział). */
export async function ensureNotificationPermission(): Promise<boolean> {
  if (!isNativeApp()) return false;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const current = await LocalNotifications.checkPermissions();
    const status = current.display === 'granted' ? current : await LocalNotifications.requestPermissions();
    return status.display === 'granted';
  } catch {
    return false;
  }
}

/** Opis stanu sprawdzania w tle pod przyciskami (null, gdy funkcja jest wyłączona). */
export function describeBackgroundStatus(
  status: BackgroundCheckStatus | null | undefined
): string | null {
  if (!status?.enabled) return null;
  if (status.paused) return t('Sprawdzanie w tle wstrzymane: serwer odrzucił hasło. Włącz je ponownie przyciskiem „Nowe odpowiedzi w tle”.');
  const when = status.lastCheckAt
    ? new Intl.DateTimeFormat(locale(), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(status.lastCheckAt))
    : t('jeszcze nie');
  if (status.lastError) return t('Ostatnie sprawdzenie w tle ({0}) nie powiodło się — brak połączenia z serwerem. Kolejna próba za kilka godzin.', when);
  return t('Sprawdzanie w tle: obserwowane ankiety {0}, ostatnie sprawdzenie {1}.', status.surveys ?? 0, when);
}
