import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  MAX_WATCHED_SURVEYS,
  backgroundTexts,
  describeBackgroundStatus,
  watchedSurveys,
} from '../src/services/backgroundCheck.ts';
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

const NOW = new Date(Date.UTC(2026, 11, 1, 10, 0, 0));

test('odpowiedzi w tle: obserwowane są tylko aktywne, niezakończone ankiety', () => {
  const watched = watchedSurveys(
    profile,
    [
      survey({ sid: 1, surveyls_title: 'Aktywna' }),
      survey({ sid: 2, active: 'N' }),
      survey({ sid: 3, expires: '2026-11-30 10:00:00' }),
      survey({ sid: 4, surveyls_title: '  ', expires: '2026-12-24 10:00:00' }),
    ],
    NOW
  );
  assert.deepEqual(
    watched.map((item) => [item.sid, item.title]),
    [
      [1, 'Aktywna'],
      [4, '#4'],
    ]
  );
  const link = parseAppLink(watched[0].link);
  assert.equal(link?.surveyId, 1);
  assert.equal(link?.username, 'admin');
});

test('odpowiedzi w tle: limit obserwowanych ankiet', () => {
  const many = Array.from({ length: MAX_WATCHED_SURVEYS + 5 }, (_, i) => survey({ sid: 1000 + i }));
  assert.equal(watchedSurveys(profile, many, NOW).length, MAX_WATCHED_SURVEYS);
});

test('odpowiedzi w tle: teksty powiadomienia mają miejsca na liczby i nazwy', () => {
  const texts = backgroundTexts();
  assert.match(texts.title, /\{0\}/);
  assert.match(texts.bodyOne, /\{0\}.*\{1\}/);
  assert.match(texts.bodyMany, /\{0\}.*\{1\}.*\{2\}/);
});

test('odpowiedzi w tle: opis stanu pod przyciskami', () => {
  assert.equal(describeBackgroundStatus(null), null);
  assert.equal(describeBackgroundStatus({ enabled: false }), null);
  assert.match(describeBackgroundStatus({ enabled: true, paused: true, lastError: 'auth' }) ?? '', /odrzucił hasło/);
  assert.match(describeBackgroundStatus({ enabled: true, surveys: 3 }) ?? '', /obserwowane ankiety 3, ostatnie sprawdzenie jeszcze nie/);
  assert.match(describeBackgroundStatus({ enabled: true, surveys: 3, lastCheckAt: NOW.getTime(), lastError: 'network' }) ?? '', /nie powiodło się/);
});
