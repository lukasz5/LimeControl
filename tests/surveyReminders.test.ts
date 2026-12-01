import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  EXPIRY_LEAD_MS,
  FOLLOWUP_DELAY_MS,
  MAX_REMINDERS_PER_PROFILE,
  linkFromNotificationExtra,
  parseLimeSurveyDate,
  planFollowUp,
  planReminders,
  reminderId,
} from '../src/services/surveyReminders.ts';
import { parseAppLink } from '../src/services/appLinks.ts';
import type { InstanceProfile, LimeSurveyItem, ParticipantItem } from '../src/types/limesurvey.ts';

const profile = (overrides: Partial<InstanceProfile> = {}): InstanceProfile => ({
  id: 'inst_1',
  name: 'Badania 2026',
  baseUrl: 'https://ankiety.example.com',
  rpcEndpoint: 'https://ankiety.example.com/index.php/admin/remotecontrol',
  username: 'admin',
  authPlugin: 'Authdb',
  connectionMode: 'direct',
  limeVersion: 'v7',
  ...overrides,
});

const survey = (overrides: Partial<LimeSurveyItem>): LimeSurveyItem => ({
  sid: 111111,
  surveyls_title: 'NPS Q4',
  startdate: null,
  expires: null,
  active: 'Y',
  ...overrides,
});

const NOW = new Date(Date.UTC(2026, 10, 29, 10, 0, 0));

test('przypomnienia: daty LimeSurvey 7 są w UTC, starszych wersji — w czasie urządzenia', () => {
  assert.equal(parseLimeSurveyDate('2026-12-01 08:30:00', true)?.toISOString(), '2026-12-01T08:30:00.000Z');
  assert.equal(parseLimeSurveyDate('2026-12-01 08:30', false)?.getTime(), new Date(2026, 11, 1, 8, 30).getTime());
  assert.equal(parseLimeSurveyDate('', true), null);
  assert.equal(parseLimeSurveyDate(null, true), null);
  assert.equal(parseLimeSurveyDate('jutro', true), null);
});

test('przypomnienia: dobę przed wygaśnięciem i w chwili startu, z linkiem do ankiety', () => {
  const planned = planReminders(
    profile(),
    [survey({ expires: '2026-12-03 18:00:00' }), survey({ sid: 222222, surveyls_title: 'Start', startdate: '2026-11-30 07:00:00' })],
    NOW
  );
  assert.deepEqual(
    planned.map((item) => [item.kind, item.sid, item.at.toISOString()]),
    [
      ['starts', 222222, '2026-11-30T07:00:00.000Z'],
      ['expires', 111111, new Date(Date.UTC(2026, 11, 3, 18) - EXPIRY_LEAD_MS).toISOString()],
    ]
  );
  const expiry = planned[1];
  assert.equal(expiry.title, 'Badania 2026');
  assert.match(expiry.body, /NPS Q4/);
  assert.equal(parseAppLink(expiry.link)?.surveyId, 111111);
  assert.doesNotMatch(expiry.link, /password/i);
});

test('przypomnienia: pomija ankiety nieaktywne, terminy minione i zbyt bliskie', () => {
  const planned = planReminders(
    profile(),
    [
      survey({ sid: 1, active: 'N', expires: '2026-12-10 12:00:00' }),
      survey({ sid: 2, expires: '2026-11-28 12:00:00' }),
      survey({ sid: 3, expires: '2026-11-30 10:02:00' }), // przypomnienie wypadłoby za 2 minuty
      survey({ sid: 4, startdate: '2026-11-29 09:00:00' }),
    ],
    NOW
  );
  assert.deepEqual(planned, []);
});

test('przypomnienia: najbliższe najpierw i nie więcej niż limit na instancję', () => {
  const many = Array.from({ length: MAX_REMINDERS_PER_PROFILE + 7 }, (_, i) =>
    survey({ sid: 1000 + i, startdate: `2026-12-${String(1 + (i % 28)).padStart(2, '0')} 09:00:00` })
  );
  const planned = planReminders(profile(), many, NOW);
  assert.equal(planned.length, MAX_REMINDERS_PER_PROFILE);
  for (let i = 1; i < planned.length; i += 1) assert.ok(planned[i - 1].at <= planned[i].at);
});

test('przypomnienia: stałe, dodatnie identyfikatory i rozpoznawanie własnych powiadomień', () => {
  const id = reminderId('inst_1', 111111, 'expires');
  assert.equal(id, reminderId('inst_1', 111111, 'expires'));
  assert.notEqual(id, reminderId('inst_1', 111111, 'starts'));
  assert.notEqual(id, reminderId('inst_2', 111111, 'expires'));
  assert.ok(id > 0 && id <= 0x7fffffff);
  const [item] = planReminders(profile(), [survey({ expires: '2026-12-03 18:00:00' })], NOW);
  assert.equal(linkFromNotificationExtra({ source: 'limecontrol-survey-reminder', link: item.link }), item.link);
  assert.equal(linkFromNotificationExtra({ link: item.link }), null);
  assert.equal(linkFromNotificationExtra(undefined), null);
});

const person = (overrides: Partial<ParticipantItem>): ParticipantItem => ({
  tid: 1,
  token: 'abc',
  sent: 'N',
  remindersent: 'N',
  completed: 'N',
  usesleft: 1,
  ...overrides,
});

test('przypomnienie o wysyłce: 3 dni po ostatnim kontakcie z osobami bez odpowiedzi', () => {
  const plan = planFollowUp(
    profile(),
    survey({ expires: '2026-12-20 12:00:00' }),
    [
      person({ tid: 1, sent: '2026-11-27 09:00' }),
      person({ tid: 2, sent: '2026-11-26 09:00', remindersent: '2026-11-28 15:30' }),
      person({ tid: 3, sent: '2026-11-28 20:00', completed: '2026-11-29 08:00' }), // odpowiedział
      person({ tid: 4 }), // niezaproszony
      person({ tid: 5, sent: '2026-11-29 08:00', usesleft: 0 }), // wykorzystał link
    ],
    NOW
  );
  assert.equal(plan.pending, 2);
  assert.equal(plan.reminder?.kind, 'followup');
  assert.equal(plan.reminder?.at.toISOString(), new Date(Date.UTC(2026, 10, 28, 15, 30) + FOLLOWUP_DELAY_MS).toISOString());
  assert.match(plan.reminder?.body ?? '', /NPS Q4.*2/);
  const link = parseAppLink(plan.reminder?.link ?? '');
  assert.equal(link?.surveyId, 111111);
  assert.equal(link?.view, 'participants');
  assert.equal(linkFromNotificationExtra({ source: 'limecontrol-survey-reminder', link: plan.reminder?.link }), plan.reminder?.link);
});

test('przypomnienie o wysyłce: nic, gdy termin minął, ankieta wygasa wcześniej albo wszyscy odpowiedzieli', () => {
  const invited = [person({ sent: '2026-11-28 09:00' })];
  assert.equal(planFollowUp(profile(), survey({}), [person({ sent: '2026-11-20 09:00' })], NOW).reminder, null);
  assert.equal(planFollowUp(profile(), survey({ expires: '2026-11-30 12:00:00' }), invited, NOW).reminder, null);
  assert.equal(planFollowUp(profile(), survey({ active: 'N' }), invited, NOW).reminder, null);
  assert.deepEqual(planFollowUp(profile(), survey({}), [person({ sent: '2026-11-28 09:00', completed: 'Y' })], NOW), {
    pending: 0,
    reminder: null,
  });
  assert.notEqual(planFollowUp(profile(), survey({}), invited, NOW).reminder, null);
});
