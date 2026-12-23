// Wspólne funkcje testów integracyjnych (tylko jednorazowa, lokalna instancja LimeSurvey).
// Zmienne: LS_URL, LS_USER, LS_PASSWORD (konto administratora instancji testowej), PLUGIN_ZIP, PLAYWRIGHT, CHROME, SHOTS.
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

const need = (name) => { if (!process.env[name]) throw new Error(`Ustaw zmienną ${name}`); return process.env[name]; };
export const PLUGIN = 'LimeControlImageRating';
export const BASE = need('LS_URL').replace(/\/$/, '');
if (!['127.0.0.1', 'localhost'].includes(new URL(BASE).hostname)) throw new Error('Testy działają tylko na lokalnej instancji.');
export const USER = need('LS_USER');
export const PASSWORD = need('LS_PASSWORD');
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
export const launch = () => chromium.launch({ executablePath: process.env.CHROME || undefined });

let key;
export async function rpc(method, ...params) {
  if (!key && method !== 'get_session_key') key = await rpc('get_session_key', USER, PASSWORD);
  const response = await fetch(`${BASE}/index.php/admin/remotecontrol`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ method, params: method === 'get_session_key' ? params : [key, ...params], id: 1 }) });
  const text = await response.text();
  let json;
  try { json = JSON.parse(text); } catch { throw new Error(`${method}: ${text.slice(0, 300)}`); }
  if (json.error) throw new Error(`${method}: ${JSON.stringify(json.error)}`);
  return json.result;
}
export const importSurvey = (xml, type = 'lss') => rpc('import_survey', Buffer.from(xml).toString('base64'), type);
export async function activate(sid) {
  const result = await rpc('activate_survey', sid);
  if (result.status !== 'OK') throw new Error(`activate_survey ${sid}: ${JSON.stringify(result)}`);
}
/** Odpowiedzi z eksportu RPC (kody pytań i odpowiedzi). */
export async function responses(sid, status = 'complete') {
  const result = await rpc('export_responses', sid, 'json', null, status, 'code', 'short');
  if (typeof result !== 'string') return [];
  return JSON.parse(Buffer.from(result, 'base64').toString('utf8')).responses.map((r) => (Object.keys(r).length === 1 && typeof Object.values(r)[0] === 'object' ? Object.values(r)[0] : r));
}
export async function login(page, user = USER, password = PASSWORD, language = 'pl') {
  await page.goto(`${BASE}/index.php/admin/authentication/sa/login`);
  await page.fill('input[name="user"]', user);
  await page.fill('input[name="password"]', password);
  const select = page.locator('select[name=loginlang]');
  if (await select.count()) await select.selectOption(language, { force: true });
  await Promise.all([page.waitForNavigation(), page.click('button[name="login_submit"]')]);
}
export async function csrf(page) {
  const token = page.locator('input[type=hidden][name*=CSRF i]').first();
  return { [await token.getAttribute('name')]: await token.inputValue() };
}
const manager = `${BASE}/index.php/admin/pluginmanager/sa`;
export async function pluginRow(page) {
  await page.goto(`${manager}/index?pageSize=100`);
  return page.locator('tr').filter({ hasText: PLUGIN }).first();
}
export async function togglePlugin(page, action) {
  const id = await (await pluginRow(page)).getAttribute('data-id');
  const response = await page.request.post(`${manager}/${action}`, { form: { ...await csrf(page), pluginId: id } });
  if (response.status() !== 200) throw new Error(`${action}: ${response.status()}`);
}
/** Instalacja przez panel: wgranie ZIP → strona potwierdzenia → Zainstaluj → Aktywuj. */
export async function install(page, zip) {
  await page.goto(`${manager}/index`);
  const upload = await page.request.post(`${manager}/upload`, { multipart: { ...await csrf(page), the_file: { name: basename(zip), mimeType: 'application/zip', buffer: readFileSync(zip) } } });
  if (!/uploadConfirm/i.test(upload.url())) throw new Error('Wgranie nie doszło do strony potwierdzenia');
  await page.goto(upload.url());
  await Promise.all([page.waitForNavigation(), page.locator('form[action*=installUploadedPlugin]').locator('button[type=submit],input[type=submit]').last().click()]);
  const flash = await page.locator('body').innerText();
  await togglePlugin(page, 'activate').catch(() => {}); // przy aktualizacji wtyczka jest już aktywna
  return flash;
}
export const editorUrl = (sid, qid) => `${BASE}/index.php/plugins/direct?${new URLSearchParams({ plugin: PLUGIN, function: 'editor', sid: String(sid), ...(qid ? { qid: String(qid) } : {}) })}`;
export const surveyUrl = (sid, lang = 'pl') => `${BASE}/index.php/${sid}?newtest=Y&lang=${lang}`;
export const NEXT = '#ls-button-submit, button[value="movenext"], button[value="movesubmit"]';
export async function next(page) {
  await Promise.all([page.waitForNavigation({ timeout: 20000 }), page.locator(NEXT).first().click()]);
}
