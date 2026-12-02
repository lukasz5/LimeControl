import { registerPlugin } from '@capacitor/core';
import { isNativeApp } from '../platform';
import { locale, t } from '../i18n';
import { buildAppLink } from './appLinks';
import { parseLimeSurveyDate } from './surveyReminders';
import type { InstanceProfile, LimeSurveyItem } from '../types/limesurvey';

/**
 * Widżet na ekranie głównym (iOS WidgetKit, Android AppWidget) z wybranymi ankietami.
 *
 * Użytkownik przypina w aplikacji do {@link MAX_WIDGET_SURVEYS} ankiet. Widżet pokazuje to, co aplikacja
 * zapisała w pamięci współdzielonej z widżetem (iOS App Group, Android SharedPreferences): liczbę
 * odpowiedzi ukończonych i niepełnych, stan ankiety i czas ostatniej aktualizacji. Sam nie łączy się
 * z serwerem i nie zna hasła — liczby odświeża aplikacja (lista ankiet, szczegóły ankiety) oraz,
 * jeśli jest włączone, sprawdzanie nowych odpowiedzi w tle.
 */

export const MAX_WIDGET_SURVEYS = 4;

export interface WidgetItem {
  profileId: string;
  profileName: string;
  sid: number;
  title: string;
  link: string;
  active: boolean;
  /** Koniec zbierania odpowiedzi (ms od epoki). */
  expires?: number;
  /** Data końca w języku aplikacji, np. „15 gru”. */
  expiresLabel?: string;
  completed?: number;
  incomplete?: number;
  /** Czas pobrania liczb (ms od epoki). */
  updatedAt?: number;
}

export interface WidgetTexts {
  title: string;
  empty: string;
  completed: string;
  incomplete: string;
  until: string;
  ended: string;
  inactive: string;
  updated: string;
}

interface HomeWidgetPlugin {
  getItems(): Promise<{ items: WidgetItem[] }>;
  setItems(options: { items: WidgetItem[]; texts: WidgetTexts }): Promise<void>;
}

const HomeWidget = registerPlugin<HomeWidgetPlugin>('HomeWidget');

/** Czy widżet jest dostępny (tylko aplikacja mobilna). */
export function homeWidgetSupported(): boolean {
  return isNativeApp();
}

/** Teksty widżetu w bieżącym języku ({0} wypełnia kod natywny). */
export function widgetTexts(): WidgetTexts {
  return {
    title: t('Ankiety'),
    empty: t('Przypnij ankiety w aplikacji LimeControl przyciskiem „Na widżecie”.'),
    completed: t('ukończone'),
    incomplete: t('niepełne'),
    until: t('do {0}'),
    ended: t('zakończona'),
    inactive: t('nieaktywna'),
    updated: t('Stan z {0}'),
  };
}

export function widgetKey(profileId: string, sid: number | string): string {
  return `${profileId}:${Number(sid)}`;
}

function toCount(value: unknown): number | undefined {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : undefined;
}

function expiresInfo(profile: InstanceProfile, survey: LimeSurveyItem): Pick<WidgetItem, 'expires' | 'expiresLabel'> {
  const date = parseLimeSurveyDate(survey.expires, profile.limeVersion === 'v7');
  if (!date) return {};
  return {
    expires: date.getTime(),
    expiresLabel: new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short' }).format(date),
  };
}

/** Pozycja widżetu dla ankiety (bez liczb — te dochodzą z get_summary). */
export function widgetItemFor(profile: InstanceProfile, survey: LimeSurveyItem): WidgetItem {
  const sid = Number(survey.sid);
  return {
    profileId: profile.id,
    profileName: profile.siteName || profile.name,
    sid,
    title: String(survey.surveyls_title || '').trim() || `#${sid}`,
    link: buildAppLink(profile, sid),
    active: survey.active === 'Y',
    ...expiresInfo(profile, survey),
  };
}

/** Uzupełnia pozycję liczbami z get_summary (wynik „all” albo pola completed/incomplete). */
export function withSummary(item: WidgetItem, summary: Record<string, unknown> | null | undefined, now = Date.now()): WidgetItem {
  if (!summary) return item;
  const completed = toCount(summary.completed_responses);
  const incomplete = toCount(summary.incomplete_responses);
  if (completed === undefined && incomplete === undefined) return item;
  return {
    ...item,
    completed: completed ?? item.completed,
    incomplete: incomplete ?? item.incomplete,
    updatedAt: now,
  };
}

/**
 * Nowa lista pozycji po pobraniu listy ankiet profilu: aktualne tytuły, stan i terminy; ankiety,
 * których już nie ma na serwerze, znikają z widżetu. Liczby zostają do czasu nowego get_summary.
 */
export function mergeSurveyList(items: WidgetItem[], profile: InstanceProfile, surveys: LimeSurveyItem[]): WidgetItem[] {
  const bySid = new Map(surveys.map((s) => [Number(s.sid), s]));
  const result: WidgetItem[] = [];
  for (const item of items) {
    if (item.profileId !== profile.id) {
      result.push(item);
      continue;
    }
    const survey = bySid.get(item.sid);
    if (!survey) continue;
    const fresh = widgetItemFor(profile, survey);
    result.push({ ...fresh, completed: item.completed, incomplete: item.incomplete, updatedAt: item.updatedAt });
  }
  return result;
}

async function read(): Promise<WidgetItem[]> {
  if (!homeWidgetSupported()) return [];
  try {
    return (await HomeWidget.getItems()).items ?? [];
  } catch {
    return [];
  }
}

async function write(items: WidgetItem[]): Promise<void> {
  if (!homeWidgetSupported()) return;
  try {
    await HomeWidget.setItems({ items, texts: widgetTexts() });
  } catch {
    // brak wtyczki (np. starsza wersja aplikacji) — widżet po prostu się nie zmieni
  }
}

/** Przypięte ankiety (wszystkie profile). */
export function widgetItems(): Promise<WidgetItem[]> {
  return read();
}

export type ToggleWidgetResult = { pinned: boolean; items: WidgetItem[] } | { error: 'limit'; items: WidgetItem[] };

/** Przypina ankietę do widżetu albo ją odpina. Przy przypięciu od razu zapisuje znane liczby. */
export async function toggleWidgetSurvey(
  profile: InstanceProfile,
  survey: LimeSurveyItem,
  summary?: Record<string, unknown> | null
): Promise<ToggleWidgetResult> {
  const items = await read();
  const key = widgetKey(profile.id, survey.sid);
  if (items.some((i) => widgetKey(i.profileId, i.sid) === key)) {
    const next = items.filter((i) => widgetKey(i.profileId, i.sid) !== key);
    await write(next);
    return { pinned: false, items: next };
  }
  if (items.length >= MAX_WIDGET_SURVEYS) return { error: 'limit', items };
  const next = [...items, withSummary(widgetItemFor(profile, survey), summary)];
  await write(next);
  return { pinned: true, items: next };
}

/** Po pobraniu listy ankiet: odświeża przypięte ankiety profilu i zwraca te, dla których trzeba pobrać liczby. */
export async function syncWidgetList(profile: InstanceProfile, surveys: LimeSurveyItem[]): Promise<WidgetItem[]> {
  const items = await read();
  if (!items.some((i) => i.profileId === profile.id)) return [];
  const next = mergeSurveyList(items, profile, surveys);
  await write(next);
  return next.filter((i) => i.profileId === profile.id && i.active);
}

/** Zapisuje liczby odpowiedzi przypiętej ankiety (nic nie robi, gdy ankieta nie jest przypięta). */
export async function updateWidgetSummary(
  profileId: string,
  sid: number | string,
  summary: Record<string, unknown> | null | undefined
): Promise<void> {
  if (!summary) return;
  const items = await read();
  const key = widgetKey(profileId, sid);
  if (!items.some((i) => widgetKey(i.profileId, i.sid) === key)) return;
  await write(items.map((i) => (widgetKey(i.profileId, i.sid) === key ? withSummary(i, summary) : i)));
}

/** Zapisuje liczby kilku ankiet naraz (po odświeżeniu listy). */
export async function updateWidgetSummaries(
  profileId: string,
  summaries: Map<number, Record<string, unknown> | null>
): Promise<void> {
  if (summaries.size === 0) return;
  const items = await read();
  await write(items.map((i) => (i.profileId === profileId && summaries.has(i.sid) ? withSummary(i, summaries.get(i.sid)) : i)));
}

/** Usuwa z widżetu ankiety usuniętego profilu. */
export async function removeWidgetProfile(profileId: string): Promise<void> {
  const items = await read();
  if (!items.some((i) => i.profileId === profileId)) return;
  await write(items.filter((i) => i.profileId !== profileId));
}

/** Po zmianie języka: te same pozycje z nowymi tekstami. */
export async function refreshWidgetTexts(): Promise<void> {
  const items = await read();
  await write(items);
}
