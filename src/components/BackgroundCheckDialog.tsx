import React, { useState } from 'react';
import { Activity, KeyRound, Loader2 } from 'lucide-react';
import { t } from '../i18n';

interface BackgroundCheckDialogProps {
  profileName: string;
  /** Hasła nie ma w pamięci ani w pęku kluczy z biometrią — trzeba je wpisać. */
  needsPassword: boolean;
  busy: boolean;
  error: string | null;
  onConfirm: (password: string) => void;
  onCancel: () => void;
}

/** Zgoda na sprawdzanie nowych odpowiedzi w tle (zapis hasła bez biometrii). */
export const BackgroundCheckDialog: React.FC<BackgroundCheckDialogProps> = ({
  profileName,
  needsPassword,
  busy,
  error,
  onConfirm,
  onCancel,
}) => {
  const [password, setPassword] = useState('');
  const canConfirm = !busy && (!needsPassword || password.length > 0);

  return (
    <div
      data-no-pull
      role="dialog"
      aria-modal="true"
      aria-labelledby="background-check-title"
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel();
      }}
    >
      <form
        className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-xl border border-slate-200 dark:border-slate-800 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (canConfirm) onConfirm(password);
        }}
      >
        <div className="mx-auto h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-700 sm:hidden" />
        <div className="flex items-center gap-2.5">
          <Activity className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          <h3 id="background-check-title" className="text-base font-bold text-slate-900 dark:text-white">
            {t('Nowe odpowiedzi w tle')}
          </h3>
        </div>
        <ul className="list-disc space-y-2 pl-5 text-xs text-slate-600 dark:text-slate-400">
          <li>{t('Kilka razy dziennie aplikacja sprawdzi liczbę odpowiedzi aktywnych ankiet w {0} i powiadomi o nowych.', profileName)}</li>
          <li>
            {t('Hasło LimeSurvey zostanie zapisane w pęku kluczy urządzenia bez Face ID i odcisku palca — inaczej sprawdzenie w tle nie mogłoby się zalogować. Hasło nie opuszcza urządzenia.')}
          </li>
          <li>
            {t('Termin sprawdzenia wybiera system: powiadomienie może przyjść z kilkugodzinnym opóźnieniem albo wcale, np. w trybie oszczędzania energii.')}
          </li>
          <li>{t('Wyłączenie tej funkcji usuwa hasło zadania w tle z urządzenia.')}</li>
        </ul>
        {needsPassword && (
          <label className="block space-y-1.5">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              {t('Hasło LimeSurvey')}
            </span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={busy}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-white"
            />
          </label>
        )}
        {error && (
          <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <button
            type="button"
            data-back-close
            onClick={onCancel}
            disabled={busy}
            className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            {t('Anuluj')}
          </button>
          <button
            type="submit"
            disabled={!canConfirm}
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{t('Włącz')}</span>
          </button>
        </div>
        <div className="pb-safe sm:hidden" />
      </form>
    </div>
  );
};
