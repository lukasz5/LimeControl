import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mergeSurveyList, widgetItemFor, widgetKey, widgetTexts, withSummary } from '../src/services/homeWidget.ts';
import { parseAppLink } from '../src/services/appLinks.ts';
import { setLang } from '../src/i18n/index.ts';
import type { InstanceProfile, LimeSurveyItem } from '../src/types/limesurvey.ts';

const profile: InstanceProfile = {
  id: 'inst_1',
  name: 'Badania 2026',
  baseUrl: 'https://ankiety.example.com',
  rpcEndpoint: 'https://ankiety.example.com/index.php/admin/remotecontrol',
  username: 'admin',
  authPlugin: 'Authdb',
  connectionMode: 'direct',
  limeVersion: 'v7',
};

const survey = (overrides: Partial<LimeSurveyItem>): LimeSurveyItem => ({
  sid: 111111,
  surveyls_title: 'NPS Q4',
  startdate: null,
  expires: null,
  active: 'Y',
  ...overrides,
});

setLang('pl');

test('widżet: pozycja ankiety ma link do ankiety, stan i datę końca', () => {
  const item = widgetItemFor(profile, survey({ expires: '2026-12-15 12:00:00' }));
  assert.equal(item.sid, 111111);
  assert.equal(item.title, 'NPS Q4');
  assert.equal(item.active, true);
  assert.equal(item.expires, Date.UTC(2026, 11, 15, 12, 0, 0));
  assert.match(item.expiresLabel ?? '', /15 gru/);
  assert.equal(parseAppLink(item.link)?.surveyId, 111111);
  assert.equal(item.completed, undefined);
});

test('widżet: liczby z get_summary i czas aktualizacji', () => {
  const item = widgetItemFor(profile, survey({}));
  const next = withSummary(item, { completed_responses: '42', incomplete_responses: 7 }, 1000);
  assert.equal(next.completed, 42);
  assert.equal(next.incomplete, 7);
  assert.equal(next.updatedAt, 1000);
  // Błąd zamiast liczb (np. nieaktywna ankieta) nie zeruje poprzednich wartości.
  assert.deepEqual(withSummary(next, { status: 'No available data' }, 2000), next);
  assert.deepEqual(withSummary(next, null, 2000), next);
});

test('widżet: lista ankiet odświeża tytuły i usuwa ankiety, których nie ma', () => {
  const other = { ...widgetItemFor({ ...profile, id: 'inst_2' }, survey({ sid: 333333 })), completed: 5 };
  const kept = { ...widgetItemFor(profile, survey({})), completed: 42, updatedAt: 1000 };
  const removed = widgetItemFor(profile, survey({ sid: 222222, surveyls_title: 'Usunięta' }));
  const merged = mergeSurveyList(
    [kept, removed, other],
    profile,
    [survey({ surveyls_title: 'NPS Q4 (grudzień)', active: 'N' })]
  );
  assert.deepEqual(
    merged.map((i) => widgetKey(i.profileId, i.sid)),
    ['inst_1:111111', 'inst_2:333333']
  );
  assert.equal(merged[0].title, 'NPS Q4 (grudzień)');
  assert.equal(merged[0].active, false);
  assert.equal(merged[0].completed, 42);
  assert.equal(merged[0].updatedAt, 1000);
  assert.equal(merged[1], other);
});

test('widżet: teksty mają miejsca na wartości z kodu natywnego', () => {
  const texts = widgetTexts();
  assert.match(texts.until, /\{0\}/);
  assert.match(texts.updated, /\{0\}/);
  setLang('en');
  assert.equal(widgetTexts().completed, 'complete');
  setLang('pl');
});
