import React, { useEffect, useState } from 'react';
import { CalendarClock, Cloud, Server, Unplug } from 'lucide-react';
import { getBackend } from '../backend';
import { getApiBase } from '../backend/apiBase';
import { rememberAccessKey } from '../backend/local';
import {
  DEVICE_KEY_PREFIX,
  HOSTED_SERVER_URL,
  connectServer,
  getServerUrl,
  isHostedServer,
  normalizeServerUrl,
  revokeDevice,
  setServerUrl,
} from '../backend/serverConnection';
import { BRAND } from '../config/brand';
import { getLang, t } from '../i18n';

const DOCS_URL = {
  pl: 'https://limecontrol.eu/docs.html#wlasny-serwer',
  en: 'https://limecontrol.eu/en/docs.html#self-hosting',
  de: 'https://limecontrol.eu/de/docs.html#self-hosting',
} as const;
const docsUrl = () => DOCS_URL[getLang()];

/** Komunikat błędu połączenia z serwerem w języku aplikacji. */
function connectErrorText(err: unknown): string {
  const detail = err instanceof Error ? err.message : String(err);
  if (detail === 'not-limecontrol') return t('Pod tym adresem nie odpowiada serwer LimeControl.');
  if (detail === 'needs-account') {
    return t('Ten serwer wymaga konta Google, którego aplikacja mobilna nie obsługuje. Połącz się z serwerem limecontrol.eu albo z własną instalacją LimeControl.');
  }
  return t('Nie udało się połączyć z serwerem: {0}', detail);
}

/**
 * Łączy aplikację z serwerem i uruchamia ją ponownie w trybie serwera. Serwer wydający klucze
 * urządzeń (usługa) loguje od razu; własna instalacja poprosi o klucz dostępu.
 */
async function connectAndReload(url: string): Promise<void> {
  const result = await connectServer(url, getLang());
  if (result.kind === 'device') rememberAccessKey(result.token);
  await setServerUrl(url);
  window.location.reload();
}

/** Odłącza aplikację mobilną od serwera LimeControl i wraca do trybu „na urządzeniu”. */
export async function disconnectServer(): Promise<void> {
  // Klucz urządzenia wydany przez usługę: usuń go na serwerze razem z zadaniami tego urządzenia.
  try {
    const backend = getBackend();
    const token = (await backend.getAuthHeaders()).Authorization?.replace(/^Bearer /, '') ?? '';
    const base = getApiBase();
    if (backend.mode === 'local' && base && token.startsWith(DEVICE_KEY_PREFIX)) await revokeDevice(base, token);
  } catch {
    // serwer niedostępny — klucz i tak przestaje być używany, a nieużywany wygasa na serwerze
  }
  try {
    await getBackend().signOut();
  } catch {
    // klucz i tak przestaje być używany po odłączeniu
  }
  await setServerUrl(null);
  window.location.reload();
}

/**
 * Jeden przycisk: połączenie z serwerem LimeControl prowadzonym przez wydawcę (app.limecontrol.eu),
 * bez konta i bez własnej instalacji.
 */
export const HostedConnect: React.FC<{ label?: string }> = ({ label }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setBusy(true);
    setError(null);
    try {
      await connectAndReload(HOSTED_SERVER_URL);
    } catch (err) {
      setError(
        err instanceof Error && err.message === 'needs-account'
          ? t('Serwer limecontrol.eu nie przyjmuje jeszcze połączeń aplikacji mobilnej. Spróbuj ponownie później albo połącz własny serwer LimeControl.')
          : connectErrorText(err)
      );
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-3 text-xs text-rose-800 dark:text-rose-200">
          {error}
        </div>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          void handleClick();
        }}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
      >
        <Cloud className="h-4 w-4" aria-hidden="true" />
        <span>{busy ? t('Łączenie...') : label || t('Połącz z serwerem limecontrol.eu')}</span>
      </button>
      <p className="max-w-xl text-xs text-slate-500 dark:text-slate-400">
        {t('Bez konta i bez instalacji — serwer prowadzi wydawca aplikacji. Trafiają na niego tylko zaplanowane zadania wraz z danymi logowania do LimeSurvey potrzebnymi do ich wykonania, przechowywane w postaci zaszyfrowanej. Odłączenie usuwa je z serwera.')}{' '}
        <a href={BRAND.privacyUrl[getLang()]} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-700 dark:text-emerald-400 underline">
          {t('Polityka prywatności')}
        </a>
      </p>
    </div>
  );
};

/**
 * Aplikacja mobilna: opcjonalne połączenie z serwerem LimeControl. Serwer dodaje harmonogram
 * (zadania wykonywane pod nieobecność użytkownika) i przekaźnik; reszta działa bez niego.
 */
export const ServerConnectionCard: React.FC = () => {
  const mode = getBackend().mode;
  const [current, setCurrent] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void getServerUrl().then((url) => {
      if (!cancelled) setCurrent(url);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleConnect(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const url = normalizeServerUrl(input);
    if (!url) {
      setError(t('Podaj adres serwera, np. https://control.example.com.'));
      return;
    }
    setBusy(true);
    try {
      await connectAndReload(url);
    } catch (err) {
      setError(connectErrorText(err));
      setBusy(false);
    }
  }

  return (
    <section
      aria-labelledby="server-connection-title"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4"
    >
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          <Server className="h-4 w-4" aria-hidden="true" />
          <span>{t('Opcjonalnie')}</span>
        </div>
        <h3 id="server-connection-title" className="mt-1 text-base font-bold text-slate-900 dark:text-white">
          {t('Serwer LimeControl')}
        </h3>
        <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          {t('Aplikacja działa bez serwera. Serwer LimeControl dodaje harmonogram — zadania wykonują się nawet wtedy, gdy telefon jest wyłączony — oraz przekaźnik. Połącz się jednym przyciskiem z serwerem limecontrol.eu albo z własną instalacją.')}
        </p>
      </div>

      {mode === 'local' && current ? (
        <div className="space-y-3">
          <p className="text-sm text-slate-700 dark:text-slate-300">
            {isHostedServer(current) ? (
              t('Połączono z serwerem limecontrol.eu prowadzonym przez wydawcę aplikacji.')
            ) : (
              <>
                {t('Połączono z serwerem:')}{' '}
                <span className="font-mono text-xs break-all">{current}</span>
              </>
            )}
          </p>
          <button
            type="button"
            onClick={() => {
              void disconnectServer();
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Unplug className="h-4 w-4" aria-hidden="true" />
            <span>{t('Odłącz serwer')}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-5">
        <HostedConnect />
        <form onSubmit={handleConnect} className="space-y-3 max-w-xl border-t border-slate-100 dark:border-slate-800 pt-4">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">{t('Własny serwer LimeControl')}</h4>
          {error && (
            <div role="alert" className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-3 text-xs text-rose-800 dark:text-rose-200">
              {error}
            </div>
          )}
          <div>
            <label htmlFor="server-url" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t('Adres serwera LimeControl')}
            </label>
            <input
              id="server-url"
              type="url"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="https://control.example.com"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="min-h-[44px] rounded-xl border border-emerald-600 px-5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 disabled:opacity-50"
          >
            {busy ? t('Łączenie...') : t('Połącz z własnym serwerem')}
          </button>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('Po połączeniu aplikacja poprosi o klucz dostępu do serwera. Profile instancji zostają na tym urządzeniu.')}{' '}
            <a href={docsUrl()} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-700 dark:text-emerald-400 underline">
              {t('Jak uruchomić własny serwer')}
            </a>
          </p>
        </form>
        </div>
      )}
    </section>
  );
};

/** Zakładka Harmonogram w aplikacji mobilnej bez serwera. */
export const ScheduleNeedsServer: React.FC<{ onConnect: () => void }> = ({ onConnect }) => (
  <div className="space-y-6">
    <div>
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t('Harmonogram ankiet')}</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        {t('Serwer o wybranej godzinie aktywuje lub zamknie ankietę albo wyśle zaproszenia i przypomnienia — nawet po zamknięciu aplikacji na telefonie.')}
      </p>
    </div>
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3 max-w-2xl">
      <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
        <CalendarClock className="h-5 w-5" aria-hidden="true" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('Harmonogram wymaga serwera LimeControl')}</h3>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        {t('Zaplanowane zadania wykonuje serwer, dlatego działają także wtedy, gdy telefon jest wyłączony. Połącz aplikację jednym przyciskiem z serwerem limecontrol.eu albo z własnym serwerem LimeControl, aby planować aktywacje, zaproszenia i przypomnienia.')}
      </p>
      <p className="text-sm text-slate-600 dark:text-slate-400">{t('Pozostałe funkcje działają bez serwera.')}</p>
      <HostedConnect />
      <button
        type="button"
        onClick={onConnect}
        className="min-h-[44px] px-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 underline"
      >
        {t('Własny serwer LimeControl')}
      </button>
    </div>
  </div>
);
