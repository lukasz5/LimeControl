import { storageGet, storageSet } from '../backend/storage';
import { isNativeApp } from '../platform';
import { locale, t } from '../i18n';
import { buildAppLink } from './appLinks';
import type { InstanceProfile, LimeSurveyItem, ParticipantItem } from '../types/limesurvey';

/**
 * Przypomnienia o terminach ankiet — tylko w aplikacji mobilnej, bez serwera.
 * Liczone na urządzeniu z dat ankiet (startdate, expires) przy każdym odświeżeniu listy
 * i planowane jako powiadomienia lokalne systemu. Nic nie jest wysyłane poza urządzenie.
 * Dotknięcie powiadomienia otwiera ankietę przez link `limecontrol://open?…&sid=…`.
 *
 * Przypomnienie o wysyłce („N osób nie odpowiedziało”) jest liczone z listy uczestników przy jej
 * wczytaniu: {@link FOLLOWUP_DELAY_MS} po ostatnim zaproszeniu lub przypomnieniu osób bez odpowiedzi.
 * Otwiera listę uczestników ankiety (`view=participants`). Samo nie wysyła żadnych wiadomości.
 */

export const KEY_REMINDERS = 'limecontrol_survey_reminders_v1';
/** Przypomnienie o wygaśnięciu: dobę wcześniej. */
export const EXPIRY_LEAD_MS = 24 * 60 * 60 * 1000;
/** Przypomnienie o wysyłce: 3 dni po ostatnim kontakcie z osobami, które nie odpowiedziały. */
export const FOLLOWUP_DELAY_MS = 3 * 24 * 60 * 60 * 1000;
/** Przypomnienia bliższe niż ten zapas są pomijane (użytkownik i tak właśnie patrzy na listę). */
const MIN_AHEAD_MS = 5 * 60 * 1000;
/** iOS trzyma najwyżej 64 zaplanowane powiadomienia aplikacji — zostawiamy zapas na kilka profili. */
export const MAX_REMINDERS_PER_PROFILE = 20;
/** Oznaczenie powiadomień tej funkcji (w `extra`), żeby nie ruszać innych. */
const SOURCE = 'limecontrol-survey-reminder';

export type ReminderKind = 'expires' | 'starts' | 'followup';
/** Przypomnienia liczone z dat ankiet (planowane od nowa przy każdym odświeżeniu listy ankiet). */
const DEADLINE_KINDS: readonly ReminderKind[] = ['expires', 'starts'];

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

/** Uczestnik zaproszony, który jeszcze nie odpowiedział i może odpowiedzieć. */
function awaitsResponse(participant: ParticipantItem): boolean {
  const sent = String(participant.sent ?? '').trim();
  const completed = String(participant.completed ?? '').trim();
  if (!sent || sent === 'N') return false;
  if (completed && completed !== 'N') return false;
  const usesLeft = participant.usesleft;
  return usesLeft === undefined || usesLeft === '' || Number(usesLeft) > 0;
}

export interface FollowUpPlan {
  /** Liczba osób bez odpowiedzi (z wczytanej części listy). */
  pending: number;
  /** Zaplanowane przypomnienie albo null — brak osób, termin minął, ankieta nieaktywna lub wygasa wcześniej. */
  reminder: PlannedReminder | null;
}

/**
 * Przypomnienie o wysyłce dla jednej ankiety: {@link FOLLOWUP_DELAY_MS} po najpóźniejszym kontakcie
 * (zaproszeniu albo przypomnieniu) z osobami, które nie odpowiedziały.
 */
export function planFollowUp(
  profile: InstanceProfile,
  survey: LimeSurveyItem,
  participants: ParticipantItem[],
  now: Date = new Date()
): FollowUpPlan {
  const utc = profile.limeVersion === 'v7';
  const sid = Number(survey.sid);
  const waiting = participants.filter(awaitsResponse);
  if (!waiting.length || !Number.isFinite(sid) || survey.active !== 'Y') return { pending: waiting.length, reminder: null };

  let lastContact = 0;
  for (const participant of waiting) {
    const reminded = String(participant.remindersent ?? '').trim();
    const contact =
      (reminded && reminded !== 'N' ? parseLimeSurveyDate(reminded, utc) : null) ?? parseLimeSurveyDate(participant.sent, utc);
    if (contact) lastContact = Math.max(lastContact, contact.getTime());
  }
  if (!lastContact) return { pending: waiting.length, reminder: null };

  const at = new Date(lastContact + FOLLOWUP_DELAY_MS);
  const expires = parseLimeSurveyDate(survey.expires, utc);
  if (at.getTime() < now.getTime() + MIN_AHEAD_MS || (expires && at.getTime() >= expires.getTime())) {
    return { pending: waiting.length, reminder: null };
  }
  const name = String(survey.surveyls_title || '').trim() || `#${sid}`;
  return {
    pending: waiting.length,
    reminder: {
      id: reminderId(profile.id, sid, 'followup'),
      at,
      kind: 'followup',
      sid,
      title: profile.name,
      body: t('Ankieta „{0}”: bez odpowiedzi {1} z zaproszonych osób. Wyślij przypomnienie.', name, waiting.length),
      link: buildAppLink(profile, sid, 'participants'),
    },
  };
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

/** Zaplanowane przypomnienia LimeControl — wszystkie, jednej instancji albo tylko wybranych rodzajów. */
async function pendingIds(
  notifications: NotificationsPlugin,
  profileId?: string,
  kinds?: readonly ReminderKind[],
  sid?: number
): Promise<number[]> {
  const { notifications: pending } = await notifications.getPending();
  return pending
    .filter((item) => {
      const extra = (item.extra ?? {}) as { source?: string; profileId?: string; kind?: ReminderKind; sid?: number };
      if (extra.source !== SOURCE || (profileId && extra.profileId !== profileId)) return false;
      if (sid !== undefined && Number(extra.sid) !== sid) return false;
      // Wersja 1.3.0 nie zapisywała rodzaju — takie powiadomienia to zawsze przypomnienia o terminach.
      return !kinds || kinds.includes(extra.kind ?? 'expires');
    })
    .map((item) => item.id);
}

function toNotification(profile: InstanceProfile, item: PlannedReminder) {
  return {
    id: item.id,
    title: item.title,
    body: item.body,
    schedule: { at: item.at, allowWhileIdle: true },
    smallIcon: 'ic_stat_limecontrol',
    extra: { source: SOURCE, profileId: profile.id, sid: item.sid, kind: item.kind, link: item.link },
  };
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
      const stale = await pendingIds(notifications, profile.id, DEADLINE_KINDS);
      if (stale.length) await notifications.cancel({ notifications: stale.map((id) => ({ id })) });
      if (!planned.length) return;
      await notifications.schedule({ notifications: planned.map((item) => toNotification(profile, item)) });
    });
    return planned.length;
  } catch {
    return null;
  }
}

/**
 * Planuje od nowa przypomnienie o wysyłce jednej ankiety (po wczytaniu listy uczestników albo wysyłce).
 * Zwraca plan albo null, gdy przypomnienia są wyłączone lub wtyczka nie działa.
 */
export async function syncFollowUpReminder(
  profile: InstanceProfile,
  survey: LimeSurveyItem,
  participants: ParticipantItem[]
): Promise<FollowUpPlan | null> {
  if (!(await remindersEnabled())) return null;
  try {
    const plan = planFollowUp(profile, survey, participants);
    await withPlugin(async (notifications) => {
      const stale = await pendingIds(notifications, profile.id, ['followup'], Number(survey.sid));
      if (stale.length) await notifications.cancel({ notifications: stale.map((id) => ({ id })) });
      if (plan.reminder) await notifications.schedule({ notifications: [toNotification(profile, plan.reminder)] });
    });
    return plan;
  } catch {
    return null;
  }
}

/** Link z dotkniętego powiadomienia (pole `extra.link`), jeśli to przypomnienie LimeControl. */
export function linkFromNotificationExtra(extra: unknown): string | null {
  const value = (extra ?? {}) as { source?: unknown; link?: unknown };
  return value.source === SOURCE && typeof value.link === 'string' ? value.link : null;
}
