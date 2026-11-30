import { storageGet, storageSet } from '../backend/storage';
import { isNativeApp } from '../platform';
import { locale, t } from '../i18n';
import { buildAppLink } from './appLinks';
import type { InstanceProfile, LimeSurveyItem } from '../types/limesurvey';

/**
 * Przypomnienia o terminach ankiet — tylko w aplikacji mobilnej, bez serwera.
 * Liczone na urządzeniu z dat ankiet (startdate, expires) przy każdym odświeżeniu listy
 * i planowane jako powiadomienia lokalne systemu. Nic nie jest wysyłane poza urządzenie.
 * Dotknięcie powiadomienia otwiera ankietę przez link `limecontrol://open?…&sid=…`.
 */

export const KEY_REMINDERS = 'limecontrol_survey_reminders_v1';
/** Przypomnienie o wygaśnięciu: dobę wcześniej. */
export const EXPIRY_LEAD_MS = 24 * 60 * 60 * 1000;
/** Przypomnienia bliższe niż ten zapas są pomijane (użytkownik i tak właśnie patrzy na listę). */
const MIN_AHEAD_MS = 5 * 60 * 1000;
/** iOS trzyma najwyżej 64 zaplanowane powiadomienia aplikacji — zostawiamy zapas na kilka profili. */
export const MAX_REMINDERS_PER_PROFILE = 20;
/** Oznaczenie powiadomień tej funkcji (w `extra`), żeby nie ruszać innych. */
const SOURCE = 'limecontrol-survey-reminder';

export type ReminderKind = 'expires' | 'starts';

export interface PlannedReminder {
  id: number;
  at: Date;
  kind: ReminderKind;
  sid: number;
  title: string;
  body: string;
  /** Link aplikacji otwierający ankietę po dotknięciu powiadomienia. */
  link: string;
}

/**
 * Data z LimeSurvey („YYYY-MM-DD HH:MM[:SS]”). LimeSurvey 7 podaje czas UTC, starsze wersje —
 * czas serwera, który traktujemy jak czas urządzenia (tak samo jak formularz dat w aplikacji).
 */
export function parseLimeSurveyDate(value: string | null | undefined, utc: boolean): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/.exec(String(value ?? '').trim());
  if (!match) return null;
  const [y, mo, d, h, mi, s] = match.slice(1).map((part) => Number(part || 0));
  const date = utc ? new Date(Date.UTC(y, mo - 1, d, h, mi, s)) : new Date(y, mo - 1, d, h, mi, s);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Stały identyfikator powiadomienia (dodatnia liczba 31-bitowa, wymagana przez Androida). */
export function reminderId(profileId: string, sid: number, kind: ReminderKind): number {
  let hash = 0x811c9dc5;
  for (const char of `${profileId}|${sid}|${kind}`) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash & 0x7fffffff) || 1;
}

function formatTime(date: Date): string {
  return new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit' }).format(date);
}

/** Lista przypomnień do zaplanowania dla jednej instancji — najbliższe najpierw. */
export function planReminders(profile: InstanceProfile, surveys: LimeSurveyItem[], now: Date = new Date()): PlannedReminder[] {
  const utc = profile.limeVersion === 'v7';
  const earliest = now.getTime() + MIN_AHEAD_MS;
  const planned: PlannedReminder[] = [];

  for (const survey of surveys) {
    const sid = Number(survey.sid);
    if (!Number.isFinite(sid) || survey.active !== 'Y') continue;
    const name = String(survey.surveyls_title || '').trim() || `#${sid}`;
    const link = buildAppLink(profile, sid);

    const expires = parseLimeSurveyDate(survey.expires, utc);
    if (expires) {
      const at = new Date(expires.getTime() - EXPIRY_LEAD_MS);
      if (at.getTime() >= earliest) {
        planned.push({
          id: reminderId(profile.id, sid, 'expires'),
          at,
          kind: 'expires',
          sid,
          title: profile.name,
          body: t('Ankieta „{0}” wygasa jutro o {1}.', name, formatTime(expires)),
          link,
        });
      }
    }

    const starts = parseLimeSurveyDate(survey.startdate, utc);
    if (starts && starts.getTime() >= earliest) {
      planned.push({
        id: reminderId(profile.id, sid, 'starts'),
        at: starts,
        kind: 'starts',
        sid,
        title: profile.name,
        body: t('Ankieta „{0}” zaczyna zbierać odpowiedzi.', name),
        link,
      });
    }
  }

  return planned.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, MAX_REMINDERS_PER_PROFILE);
}

/* ---------- warstwa natywna ---------- */

export type ReminderPermission = 'granted' | 'denied' | 'unsupported';

export async function remindersEnabled(): Promise<boolean> {
  if (!isNativeApp()) return false;
  return (await storageGet(KEY_REMINDERS)) === 'on';
}

type NotificationsPlugin = typeof import('@capacitor/local-notifications').LocalNotifications;

/**
 * Wywołuje wtyczkę powiadomień. Obiektu wtyczki nie wolno zwracać z funkcji async: to proxy
 * Capacitora, które odpowiada na każdą właściwość — także `then` — więc `await` zawiesza się na nim.
 */
async function withPlugin<T>(fn: (notifications: NotificationsPlugin) => Promise<T>): Promise<T> {
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  return fn(LocalNotifications);
}

/** Włącza przypomnienia (pyta system o zgodę na powiadomienia) albo je wyłącza i usuwa zaplanowane. */
export async function setRemindersEnabled(enabled: boolean): Promise<ReminderPermission> {
  if (!isNativeApp()) return 'unsupported';
  try {
    if (!enabled) {
      await storageSet(KEY_REMINDERS, 'off');
      await clearReminders();
      return 'granted';
    }
    const status = await withPlugin(async (notifications) => {
      const current = await notifications.checkPermissions();
      return current.display === 'granted' ? current : notifications.requestPermissions();
    });
    if (status.display !== 'granted') {
      await storageSet(KEY_REMINDERS, 'off');
      return 'denied';
    }
    await storageSet(KEY_REMINDERS, 'on');
    return 'granted';
  } catch {
    return 'unsupported';
  }
}

async function pendingIds(notifications: NotificationsPlugin, profileId?: string): Promise<number[]> {
  const { notifications: pending } = await notifications.getPending();
  return pending
    .filter((item) => {
      const extra = (item.extra ?? {}) as { source?: string; profileId?: string };
      return extra.source === SOURCE && (!profileId || extra.profileId === profileId);
    })
    .map((item) => item.id);
}

/** Usuwa zaplanowane przypomnienia — jednej instancji albo wszystkie. */
export async function clearReminders(profileId?: string): Promise<void> {
  if (!isNativeApp()) return;
  try {
    await withPlugin(async (notifications) => {
      const ids = await pendingIds(notifications, profileId);
      if (ids.length) await notifications.cancel({ notifications: ids.map((id) => ({ id })) });
    });
  } catch {
    // brak wtyczki albo zgody — nie ma czego usuwać
  }
}

/**
 * Planuje przypomnienia jednej instancji od nowa (po odświeżeniu listy ankiet).
 * Zwraca liczbę zaplanowanych powiadomień albo null, gdy przypomnienia są wyłączone.
 */
export async function syncReminders(profile: InstanceProfile, surveys: LimeSurveyItem[]): Promise<number | null> {
  if (!(await remindersEnabled())) return null;
  try {
    const planned = planReminders(profile, surveys);
    await withPlugin(async (notifications) => {
      const stale = await pendingIds(notifications, profile.id);
      if (stale.length) await notifications.cancel({ notifications: stale.map((id) => ({ id })) });
      if (!planned.length) return;
      await notifications.schedule({
        notifications: planned.map((item) => ({
          id: item.id,
          title: item.title,
          body: item.body,
          schedule: { at: item.at, allowWhileIdle: true },
          smallIcon: 'ic_stat_limecontrol',
          extra: { source: SOURCE, profileId: profile.id, sid: item.sid, link: item.link },
        })),
      });
    });
    return planned.length;
  } catch {
    return null;
  }
}

/** Link z dotkniętego powiadomienia (pole `extra.link`), jeśli to przypomnienie LimeControl. */
export function linkFromNotificationExtra(extra: unknown): string | null {
  const value = (extra ?? {}) as { source?: unknown; link?: unknown };
  return value.source === SOURCE && typeof value.link === 'string' ? value.link : null;
}
