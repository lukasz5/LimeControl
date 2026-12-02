import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BarChart3,
  CalendarClock,
  ChevronRight,
  CloudOff,
  CopyPlus,
  Download,
  GitCompareArrows,
  LayoutGrid,
  LibraryBig,
  Lock,
  MoreVertical,
  Play,
  RefreshCw,
  BellOff,
  BellRing,
  Search,
  Server,
  Users,
  X,
} from 'lucide-react';
import {
  activateSurvey,
  activateTokens,
  copySurvey,
  exportResponses,
  formatLimeSurveyDateTime,
  getFieldmap,
  getSummary,
  getSurveyProperties,
  setSurveyProperties,
  shouldUseUtcDates,
} from '../services/limeSurveyRpc';
import type {
  ActiveSession,
  FieldmapEntry,
  InstanceProfile,
  LimeSurveyItem,
  SurveyProperties,
  SurveySummary,
} from '../types/limesurvey';
import { FieldworkCard } from './FieldworkCard';
import { useNotifications } from './NotificationProvider';
import { SurveyToolsCard } from './SurveyToolsCard';
import { TemplateLibrary } from './TemplateLibrary';
import { SurveyComparisonChart } from './SurveyComparisonChart';
import { SurveySummaryCharts } from './SurveySummaryCharts';
import { SurveySummaryRing } from './SurveySummaryRing';
import { saveFile } from '../services/nativeBridge';
import type { SurveySnapshot } from '../services/surveyCache';
import { PULL_THRESHOLD, usePullToRefresh } from '../hooks/usePullToRefresh';
import { locale, t } from '../i18n';
import { describeBackgroundStatus, type BackgroundCheckStatus } from '../services/backgroundCheck';
import { updateWidgetSummary, widgetKey } from '../services/homeWidget';

interface SurveysViewProps {
  activeSession: ActiveSession | null;
  surveys: LimeSurveyItem[];
  loadingSurveys: boolean;
  onRefreshSurveys: () => Promise<void>;
  onScheduleSurvey: (surveyId: number) => void;
  onOpenParticipants: (surveyId: number) => void;
  onGoToInstances: () => void;
  /** Profil połączonej instancji (adres bazowy dla łącznika StrefaAnkiet). */
  activeProfile?: InstanceProfile | null;
  /** Ankieta do otwarcia (np. z linku aplikacji); po obsłużeniu wywoływane jest onFocusHandled. */
  focusSurveyId?: number | null;
  onFocusHandled?: () => void;
  /** Aplikacja mobilna: ostatnio pobrana lista ankiet, pokazywana przed połączeniem. */
  snapshot?: SurveySnapshot | null;
  onConnectSnapshotProfile?: () => void;
  /** Aplikacja mobilna: przypomnienia o terminach ankiet (bez tej funkcji przycisk jest ukryty). */
  remindersOn?: boolean;
  onToggleReminders?: () => void;
  /** Aplikacja mobilna: sprawdzanie nowych odpowiedzi w tle (bez tej funkcji przycisk jest ukryty). */
  backgroundStatus?: BackgroundCheckStatus | null;
  onToggleBackground?: () => void;
  /** Klucze ankiet przypiętych do widżetu (`profil:sid`); brak — widżet niedostępny. */
  widgetKeys?: string[];
  onToggleWidget?: (survey: LimeSurveyItem, summary: SurveySummary | null) => void;
}

type StatusFilter = 'all' | 'active' | 'inactive';

export const SurveysView: React.FC<SurveysViewProps> = ({
  activeSession,
  surveys,
  loadingSurveys,
  onRefreshSurveys,
  onScheduleSurvey,
  onOpenParticipants,
  onGoToInstances,
  activeProfile = null,
  focusSurveyId = null,
  onFocusHandled,
  snapshot = null,
  onConnectSnapshotProfile,
  remindersOn = false,
  onToggleReminders,
  backgroundStatus = null,
  onToggleBackground,
  widgetKeys,
  onToggleWidget,
}) => {
  const { notify } = useNotifications();
  const backgroundOn = Boolean(backgroundStatus?.enabled && !backgroundStatus.paused);
  const backgroundNote = describeBackgroundStatus(backgroundStatus);
  const { pull, refreshing } = usePullToRefresh(Boolean(activeSession), onRefreshSurveys);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [selectedSurvey, setSelectedSurvey] = useState<LimeSurveyItem | null>(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  /** Ankieta do zaznaczenia po odświeżeniu listy (np. świeżo zaimportowana z biblioteki). */
  const [pendingSelectSid, setPendingSelectSid] = useState<number | null>(null);
  const [openQuickMenuSid, setOpenQuickMenuSid] = useState<number | null>(null);
  const comparisonSectionRef = useRef<HTMLDivElement | null>(null);
  const statsSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (openQuickMenuSid === null) return;
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest('[data-quick-actions-root="true"]')) {
        setOpenQuickMenuSid(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenQuickMenuSid(null);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openQuickMenuSid]);

  // Selected survey details
  const [summary, setSummary] = useState<SurveySummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [properties, setProperties] = useState<SurveyProperties | null>(null);

  // Action states
  const [busyAction, setBusyAction] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState<string | null>(null);

  // Activation & Schedule date inputs
  const [alsoActivateTokens, setAlsoActivateTokens] = useState(false);
  const [startDateInput, setStartDateInput] = useState('');
  const [expiresDateInput, setExpiresDateInput] = useState('');

  // Export state
  const [exportFormat, setExportFormat] = useState<'csv' | 'xls' | 'json'>('csv');
  const [exportStatus, setExportStatus] = useState<'all' | 'complete' | 'incomplete'>('all');
  const [exportPreview, setExportPreview] = useState<string | null>(null);
  const [fieldmapPreview, setFieldmapPreview] = useState<FieldmapEntry[] | null>(null);
  const [fieldmapLoading, setFieldmapLoading] = useState(false);

  // Copy survey state
  const [copyTitle, setCopyTitle] = useState('');

  const filteredSurveys = useMemo(() => {
    return surveys.filter((s) => {
      if (filter === 'active' && s.active !== 'Y') return false;
      if (filter === 'inactive' && s.active === 'Y') return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const normalizedIdQuery = q.replace(/^(#|sid:?)\s*/i, '');
        const title = String(s.surveyls_title || '').toLowerCase();
        const sidStr = String(s.sid);
        return (
          title.includes(q) ||
          sidStr.includes(q) ||
          (normalizedIdQuery.length > 0 && sidStr.includes(normalizedIdQuery))
        );
      }
      return true;
    });
  }, [surveys, filter, search]);

  // Ankieta wskazana linkiem: zaznacz ją i otwórz szczegóły (na telefonie — szufladę).
  useEffect(() => {
    if (focusSurveyId === null || !activeSession) return;
    setPendingSelectSid(focusSurveyId);
    setMobileDetailOpen(true);
    onFocusHandled?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusSurveyId, activeSession]);

  useEffect(() => {
    // Świeżo zaimportowana ankieta ma pierwszeństwo przed dotychczasowym zaznaczeniem.
    if (pendingSelectSid !== null) {
      const imported = surveys.find((s) => Number(s.sid) === pendingSelectSid);
      if (imported) {
        setSearch('');
        setFilter('all');
        setSelectedSurvey(imported);
        setPendingSelectSid(null);
      }
      return;
    }
    if (!selectedSurvey && filteredSurveys.length > 0) {
      const firstActive = filteredSurveys.find((s) => s.active === 'Y');
      setSelectedSurvey(firstActive || filteredSurveys[0]);
    } else if (selectedSurvey) {
      const updated = surveys.find((s) => s.sid === selectedSurvey.sid);
      if (updated) {
        setSelectedSurvey(updated);
      }
    }
  }, [surveys, filteredSurveys, selectedSurvey, pendingSelectSid]);

  useEffect(() => {
    if (!activeSession || !selectedSurvey) {
      setSummary(null);
      setProperties(null);
      return;
    }

    let cancelled = false;
    setSummaryLoading(true);
    setSummaryError(null);
    setActionMsg(null);
    setActionErr(null);
    setExportPreview(null);
    setFieldmapPreview(null);
    setCopyTitle(t('{0} (Kopia)', selectedSurvey.surveyls_title));
    setStartDateInput(
      selectedSurvey.startdate
        ? selectedSurvey.startdate.replace(' ', 'T').slice(0, 16)
        : ''
    );
    setExpiresDateInput(
      selectedSurvey.expires
        ? selectedSurvey.expires.replace(' ', 'T').slice(0, 16)
        : ''
    );

    Promise.all([
      getSummary(
        activeSession.rpcEndpoint,
        activeSession.sessionKey,
        selectedSurvey.sid,
        'all',
        activeSession.connectionMode
      ).catch((err) => {
        if (!cancelled) {
          setSummaryError(
            err instanceof Error ? err.message : t('Brak podsumowania dla nieaktywnej ankiety.')
          );
        }
        return null;
      }),
      getSurveyProperties(
        activeSession.rpcEndpoint,
        activeSession.sessionKey,
        selectedSurvey.sid,
        activeSession.connectionMode
      ).catch(() => null),
    ]).then(([sum, props]) => {
      if (cancelled) return;
      setSummary(sum);
      setProperties(props);
      if (sum) void updateWidgetSummary(activeSession.profileId, selectedSurvey.sid, sum);
      setSummaryLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [activeSession, selectedSurvey?.sid]);

  async function handleActivateNow() {
    if (!activeSession || !selectedSurvey) return;
    setBusyAction(true);
    setActionErr(null);
    setActionMsg(null);

    try {
      await activateSurvey(
        activeSession.rpcEndpoint,
        activeSession.sessionKey,
        selectedSurvey.sid,
        activeSession.connectionMode
      );

      if (alsoActivateTokens) {
        await activateTokens(
          activeSession.rpcEndpoint,
          activeSession.sessionKey,
          selectedSurvey.sid,
          activeSession.connectionMode
        ).catch(() => null);
      }

      const useUtc = shouldUseUtcDates(activeSession.limeVersion);
      const propsToSave: Record<string, string> = {};
      if (startDateInput) {
        propsToSave.startdate = formatLimeSurveyDateTime(startDateInput, useUtc);
      }
      if (expiresDateInput) {
        propsToSave.expires = formatLimeSurveyDateTime(expiresDateInput, useUtc);
      }
      if (Object.keys(propsToSave).length > 0) {
        await setSurveyProperties(
          activeSession.rpcEndpoint,
          activeSession.sessionKey,
          selectedSurvey.sid,
          propsToSave,
          activeSession.connectionMode
        );
      }

      await onRefreshSurveys();
      const msg = t('Ankieta #{0} została pomyślnie aktywowana.', selectedSurvey.sid);
      setActionMsg(msg);
      notify({
        type: 'success',
        title: t('Ankieta aktywowana'),
        message: `${selectedSurvey.surveyls_title} (SID ${selectedSurvey.sid})`,
      });
    } catch (err) {
      setActionErr(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyAction(false);
    }
  }

  async function handleUpdateWindow() {
    if (!activeSession || !selectedSurvey) return;
    setBusyAction(true);
    setActionErr(null);
    setActionMsg(null);
    try {
      const useUtc = shouldUseUtcDates(activeSession.limeVersion);
      const propsToSave: Record<string, string | null> = {
        startdate: startDateInput
          ? formatLimeSurveyDateTime(startDateInput, useUtc)
          : null,
        expires: expiresDateInput
          ? formatLimeSurveyDateTime(expiresDateInput, useUtc)
          : null,
      };
      await setSurveyProperties(
        activeSession.rpcEndpoint,
        activeSession.sessionKey,
        selectedSurvey.sid,
        propsToSave,
        activeSession.connectionMode
      );
      await onRefreshSurveys();
      setActionMsg(
        useUtc
          ? t('Zaktualizowano daty startdate / expires (UTC dla LimeSurvey 7).')
          : t('Zaktualizowano daty startdate / expires w LimeSurvey.')
      );
      notify({
        type: 'success',
        title: t('Zaktualizowano harmonogram dat'),
        message: t('Zapisano właściwości ankiety #{0}.', selectedSurvey.sid),
      });
    } catch (err) {
      setActionErr(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyAction(false);
    }
  }

  async function handleCloseSurveyNow() {
    if (!activeSession || !selectedSurvey) return;
    setBusyAction(true);
    setActionErr(null);
    setActionMsg(null);
    try {
      const useUtc = shouldUseUtcDates(activeSession.limeVersion);
      const nowIso = new Date().toISOString();
      const nowFormatted = formatLimeSurveyDateTime(nowIso, useUtc);
      await setSurveyProperties(
        activeSession.rpcEndpoint,
        activeSession.sessionKey,
        selectedSurvey.sid,
        { expires: nowFormatted },
        activeSession.connectionMode
      );
      setExpiresDateInput(formatLimeSurveyDateTime(nowIso, false).replace(' ', 'T').slice(0, 16));
      await onRefreshSurveys();
      setActionMsg(
        t('Zamknięto przyjmowanie odpowiedzi (ustawiono expires = {0}{1}).', nowFormatted, useUtc ? ' UTC' : '')
      );
      notify({
        type: 'info',
        title: t('Zamknięto ankietę'),
        message: t('Ankieta #{0} wygasła ({1}).', selectedSurvey.sid, nowFormatted),
      });
    } catch (err) {
      setActionErr(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyAction(false);
    }
  }

  async function handleInspectFieldmap() {
    if (!activeSession || !selectedSurvey) return;
    setFieldmapLoading(true);
    setActionErr(null);
    try {
      const map = await getFieldmap(
        activeSession.rpcEndpoint,
        activeSession.sessionKey,
        selectedSurvey.sid,
        properties?.language ? String(properties.language) : null,
        activeSession.connectionMode
      );
      const entries = Object.values(map).slice(0, 20);
      setFieldmapPreview(entries);
    } catch (err) {
      setActionErr(err instanceof Error ? err.message : String(err));
    } finally {
      setFieldmapLoading(false);
    }
  }

  async function handleExport() {
    if (!activeSession || !selectedSurvey) return;
    setBusyAction(true);
    setActionErr(null);
    setActionMsg(null);
    setExportPreview(null);

    try {
      const result = await exportResponses(
        activeSession.rpcEndpoint,
        activeSession.sessionKey,
        selectedSurvey.sid,
        exportFormat,
        exportStatus,
        'full',
        undefined,
        activeSession.connectionMode
      );

      const mimeMap = {
        csv: 'text/csv;charset=utf-8',
        xls: 'application/vnd.ms-excel',
        json: 'application/json;charset=utf-8',
      };
      await saveFile(`survey_${selectedSurvey.sid}_responses.${exportFormat}`, new Uint8Array(result.bytes), mimeMap[exportFormat]);

      if (result.textPreview) {
        const lines = result.textPreview.split('\n').slice(0, 12).join('\n');
        setExportPreview(lines);
      }
      setActionMsg(t('Pobrano plik odpowiedzi ({0}).', exportFormat.toUpperCase()));
      notify({
        type: 'success',
        title: t('Eksport odpowiedzi zakończony'),
        message: t('Pobrano plik {0} dla ankiety #{1}.', exportFormat.toUpperCase(), selectedSurvey.sid),
      });
    } catch (err) {
      setActionErr(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyAction(false);
    }
  }

  async function handleCopySurvey() {
    if (!activeSession || !selectedSurvey || !copyTitle.trim()) return;
    setBusyAction(true);
    setActionErr(null);
    setActionMsg(null);
    try {
      await copySurvey(
        activeSession.rpcEndpoint,
        activeSession.sessionKey,
        selectedSurvey.sid,
        copyTitle.trim(),
        activeSession.connectionMode
      );
      await onRefreshSurveys();
      setActionMsg(t('Utworzono kopię ankiety: „{0}”.', copyTitle.trim()));
    } catch (err) {
      setActionErr(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyAction(false);
    }
  }

  if (!activeSession && snapshot && snapshot.surveys.length > 0) {
    const savedAt = new Date(snapshot.savedAt);
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <CloudOff className="h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {t('Ostatnio pobrana lista: {0}', snapshot.profileName)}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {Number.isNaN(savedAt.getTime())
                  ? t('Lista zapisana na urządzeniu. Połącz się, aby ją odświeżyć i zarządzać ankietami.')
                  : t('Stan z {0}. Połącz się, aby odświeżyć listę i zarządzać ankietami.', savedAt.toLocaleString(locale()))}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onConnectSnapshotProfile ?? onGoToInstances}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0"
          >
            {t('Połącz')}
          </button>
        </div>
        <ul className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
          {snapshot.surveys.map((survey) => {
            const isActive = survey.active === 'Y';
            return (
              <li key={survey.sid} className="px-4 py-3">
                <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {survey.surveyls_title || t('Ankieta #{0}', survey.sid)}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  <span>SID {survey.sid}</span>
                  <span aria-hidden="true">·</span>
                  <span className={isActive ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-amber-700 dark:text-amber-400 font-semibold'}>
                    {isActive ? t('Aktywna') : t('Nieaktywna')}
                  </span>
                  {survey.expires && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{t('Koniec:')}{' '}{survey.expires.slice(0, 10)}</span>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  if (!activeSession) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 sm:p-12 text-center space-y-4">
        <Server className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
        <div className="space-y-1.5 max-w-lg mx-auto">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {t('Połącz się z instancją LimeSurvey')}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t('Dodaj adres swojego serwera i dane administratora w zakładce Instancje, aby przeglądać ankiety, uruchamiać je, planować harmonogram aktywacji i eksportować odpowiedzi.')}
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToInstances}
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          {t('Konfiguruj połączenie')}
        </button>
      </div>
    );
  }

  const activeCount = surveys.filter((s) => s.active === 'Y').length;
  const inactiveCount = surveys.length - activeCount;

  const detailContent = selectedSurvey ? (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            <span>SID {selectedSurvey.sid}</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                selectedSurvey.active === 'Y'
                  ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                  : 'font-semibold text-amber-700 dark:text-amber-400'
              }
            >
              {selectedSurvey.active === 'Y' ? t('Aktywna') : t('Nieaktywna')}
            </span>
            {properties?.language && (
              <>
                <span aria-hidden="true">·</span>
                <span>{t('Język:')}{' '}{String(properties.language)}</span>
              </>
            )}
          </div>
          <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
            {selectedSurvey.surveyls_title}
          </h3>
          {onToggleWidget && widgetKeys && activeSession && (() => {
            const pinned = widgetKeys.includes(widgetKey(activeSession.profileId, selectedSurvey.sid));
            return (
              <button
                type="button"
                aria-pressed={pinned}
                onClick={() => onToggleWidget(selectedSurvey, summary)}
                title={t('Liczba odpowiedzi tej ankiety w widżecie LimeControl na ekranie głównym.')}
                className={`mt-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${pinned
                    ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('Na widżecie')}</span>
              </button>
            );
          })()}
        </div>
        <button
          type="button"
          onClick={() => setMobileDetailOpen(false)}
          aria-label={t('Zamknij szczegóły')}
          data-back-close
          className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {actionErr && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-3.5 text-xs text-rose-800 dark:text-rose-200">
          {actionErr}
        </div>
      )}

      {actionMsg && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 p-3.5 text-xs font-medium text-emerald-800 dark:text-emerald-200">
          {actionMsg}
        </div>
      )}

      <div ref={statsSectionRef} className="space-y-5 scroll-mt-4">
        <SurveySummaryRing
          summary={summary}
          loading={summaryLoading}
          error={summaryError}
        />

        <SurveySummaryCharts
          surveyTitle={selectedSurvey.surveyls_title}
          surveyId={selectedSurvey.sid}
          isActive={selectedSurvey.active === 'Y'}
          summary={summary}
          loading={summaryLoading}
          error={summaryError}
          onCompareWithAnother={
            surveys.length >= 2
              ? () => {
                  setMobileDetailOpen(false);
                  setCompareOpen(true);
                  requestAnimationFrame(() => {
                    comparisonSectionRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    });
                  });
                }
              : undefined
          }
        />
      </div>

      {/* Aktywacja / Harmonogram / Zamknięcie */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
          {t('Cykl życia ankiety')}
        </h4>

        {selectedSurvey.active !== 'Y' ? (
          <div className="space-y-3">
            <label className="flex min-h-[44px] items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={alsoActivateTokens}
                onChange={(e) => setAlsoActivateTokens(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>{t('Jednocześnie utwórz tabelę uczestników (activate_tokens)')}</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busyAction}
                onClick={() => {
                  void handleActivateNow();
                }}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Play className="h-4 w-4" />
                <span>{t('Aktywuj teraz (activate_survey)')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileDetailOpen(false);
                  onScheduleSurvey(selectedSurvey.sid);
                }}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <CalendarClock className="h-4 w-4 text-emerald-600" />
                <span>{t('Zaplanuj na później')}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileDetailOpen(false);
                onOpenParticipants(selectedSurvey.sid);
              }}
              className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Users className="h-4 w-4" />
              <span>{t('Uczestnicy i tokeny')}</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={busyAction}
              onClick={() => {
                void handleCloseSurveyNow();
              }}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-rose-200 dark:border-rose-900/60 px-4 text-xs font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              <span>{t('Zamknij ankietę teraz (expires)')}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileDetailOpen(false);
                onOpenParticipants(selectedSurvey.sid);
              }}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Users className="h-4 w-4" />
              <span>{t('Uczestnicy i tokeny')}</span>
            </button>
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t('Okno dostępności (set_survey_properties)')}
            </div>
            {activeSession.limeVersion === 'v7' && (
              <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                {t('Tryb LS 7: zapis w UTC')}
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                {t('Data startu (startdate)')}
              </label>
              <input
                type="datetime-local"
                value={startDateInput}
                onChange={(e) => setStartDateInput(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 font-mono text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                {t('Data wygaśnięcia (expires)')}
              </label>
              <input
                type="datetime-local"
                value={expiresDateInput}
                onChange={(e) => setExpiresDateInput(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 font-mono text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>
          <button
            type="button"
            disabled={busyAction}
            onClick={() => {
              void handleUpdateWindow();
            }}
            className="min-h-[44px] rounded-xl bg-slate-900 dark:bg-slate-800 px-4 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {t('Zapisz daty w LimeSurvey')}
          </button>
        </div>
      </div>

      <SurveyToolsCard
        activeSession={activeSession}
        survey={selectedSurvey}
        properties={properties}
        onPropertiesChanged={setProperties}
      />

      <FieldworkCard activeSession={activeSession} activeProfile={activeProfile} survey={selectedSurvey} />

      {/* Eksport odpowiedzi */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
          {t('Eksport odpowiedzi (export_responses)')}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t('Format pliku')}
            </label>
            <select
              value={exportFormat}
              onChange={(e) =>
                setExportFormat(e.target.value as 'csv' | 'xls' | 'json')
              }
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value="csv">{t('CSV (tekst rozdzielany przecinkami)')}</option>
              <option value="xls">Excel (.xls)</option>
              <option value="json">JSON</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t('Zakres odpowiedzi')}
            </label>
            <select
              value={exportStatus}
              onChange={(e) =>
                setExportStatus(
                  e.target.value as 'all' | 'complete' | 'incomplete'
                )
              }
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value="all">{t('Wszystkie odpowiedzi')}</option>
              <option value="complete">{t('Tylko ukończone')}</option>
              <option value="incomplete">{t('Tylko nieukończone')}</option>
            </select>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={busyAction || selectedSurvey.active !== 'Y'}
            onClick={() => {
              void handleExport();
            }}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>{t('Pobierz wyniki (')}{exportFormat.toUpperCase()})</span>
          </button>

          <button
            type="button"
            disabled={fieldmapLoading}
            onClick={() => {
              void handleInspectFieldmap();
            }}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
          >
            <span>
              {fieldmapLoading
                ? t('Pobieranie pól...')
                : t('Mapa pól (get_fieldmap)')}
            </span>
          </button>
        </div>

        {fieldmapPreview && (
          <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <span>{t('Struktura kolumn odpowiedzi (pierwsze')}{' '}{fieldmapPreview.length})</span>
              <span className="font-mono text-slate-500">SGQA / LS 7 Q-code</span>
            </div>
            <div className="max-h-40 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-[11px]">
              {fieldmapPreview.map((entry, idx) => (
                <div
                  key={`${entry.fieldname}-${idx}`}
                  className="py-1.5 flex items-center justify-between gap-3"
                >
                  <span className="font-mono text-emerald-700 dark:text-emerald-400 truncate">
                    {entry.fieldname}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 truncate max-w-[60%]">
                    {entry.title || entry.question || entry.type || '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {exportPreview && (
          <pre className="mt-2 rounded-xl bg-slate-50 dark:bg-slate-950 p-3 font-mono text-[11px] text-slate-700 dark:text-slate-300 overflow-x-auto border border-slate-100 dark:border-slate-800">
            {exportPreview}
          </pre>
        )}
      </div>

      {/* Kopiowanie ankiety */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
          {t('Duplikowanie ankiety (copy_survey)')}
        </h4>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={copyTitle}
            onChange={(e) => setCopyTitle(e.target.value)}
            placeholder={t('Nazwa nowej kopii')}
            className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-white"
          />
          <button
            type="button"
            disabled={busyAction || !copyTitle.trim()}
            onClick={() => {
              void handleCopySurvey();
            }}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <CopyPlus className="h-4 w-4" />
            <span>{t('Kopiuj ankietę')}</span>
          </button>
        </div>
      </div>
    </div>
  ) : null;

  const pullVisible = pull > 0 || refreshing;
  return (
    <div className="space-y-5">
      {pullVisible && (
        <div
          className="pointer-events-none fixed left-1/2 z-40 -translate-x-1/2"
          style={{ top: `calc(54px + env(safe-area-inset-top, 0px) + ${refreshing ? 12 : Math.max(0, pull - 28)}px)` }}
          role="status"
          aria-live="polite"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg">
            <RefreshCw
              className={`h-5 w-5 ${pull >= PULL_THRESHOLD || refreshing ? 'text-emerald-600' : 'text-slate-400'} ${refreshing ? 'animate-spin' : ''}`}
              style={refreshing ? undefined : { transform: `rotate(${Math.round((pull / PULL_THRESHOLD) * 270)}deg)` }}
              aria-hidden="true"
            />
            <span className="sr-only">{refreshing ? t('Odświeżanie listy ankiet…') : t('Puść, aby odświeżyć')}</span>
          </div>
        </div>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {t('Ankiety w instancji')}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {activeSession.profileName}{' '}{t('· Łącznie:')}{' '}{surveys.length}{' '}{t('· Aktywne:')}{' '}{activeCount}{' '}{t('· Nieaktywne:')}{' '}{inactiveCount}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            type="button"
            aria-expanded={libraryOpen}
            onClick={() => setLibraryOpen((prev) => !prev)}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${libraryOpen
                ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
          >
            <LibraryBig className="h-4 w-4" aria-hidden="true" />
            <span>{t('Biblioteka szablonów')}</span>
          </button>

          {surveys.length >= 2 && (
            <button
              type="button"
              aria-expanded={compareOpen}
              onClick={() => setCompareOpen((prev) => !prev)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${compareOpen
                  ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
              <span>{compareOpen ? t('Ukryj porównanie') : t('Porównaj ankiety')}</span>
            </button>
          )}

          {onToggleReminders && (
            <button
              type="button"
              aria-pressed={remindersOn}
              onClick={onToggleReminders}
              title={t('Powiadomienie dobę przed wygaśnięciem ankiety, w chwili rozpoczęcia zbierania odpowiedzi i 3 dni po zaproszeniu osób, które nie odpowiedziały.')}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${remindersOn
                  ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              {remindersOn ? <BellRing className="h-4 w-4" aria-hidden="true" /> : <BellOff className="h-4 w-4" aria-hidden="true" />}
              <span>{t('Przypomnienia o terminach')}</span>
            </button>
          )}

          {onToggleBackground && (
            <button
              type="button"
              aria-pressed={backgroundOn}
              onClick={onToggleBackground}
              title={t('Kilka razy dziennie sprawdzenie liczby odpowiedzi aktywnych ankiet i powiadomienie o nowych. Termin wybiera system.')}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${backgroundOn
                  ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              <Activity className="h-4 w-4" aria-hidden="true" />
              <span>{t('Nowe odpowiedzi w tle')}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              void onRefreshSurveys();
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`h-4 w-4 ${loadingSurveys ? 'animate-spin' : ''}`} />
            <span>{t('Odśwież listę')}</span>
          </button>
        </div>
      </div>

      {onToggleBackground && backgroundNote && (
        <p
          role={backgroundStatus?.paused ? 'alert' : undefined}
          className={`-mt-1 text-xs ${backgroundStatus?.paused ? 'font-medium text-amber-700 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'}`}
        >
          {backgroundNote}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            inputMode="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={t('Szukaj ankiet po tytule lub ID')}
            placeholder={t('Szukaj po tytule lub ID (np. 123456)...')}
            className={`w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-10 ${search ? 'pr-11' : 'pr-4'} text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none`}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label={t('Wyczyść wyszukiwanie')}
              className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start">
          {(search.trim() !== '' || filter !== 'all') && (
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {t('Wyniki:')}{' '}{filteredSurveys.length} / {surveys.length}
            </span>
          )}

          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${filter === 'all'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'}`}
            >
              {t('Wszystkie')}
            </button>
            <button
              type="button"
              onClick={() => setFilter('active')}
              className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${filter === 'active'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'}`}
            >
              {t('Aktywne')}
            </button>
            <button
              type="button"
              onClick={() => setFilter('inactive')}
              className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${filter === 'inactive'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'}`}
            >
              {t('Nieaktywne')}
            </button>
          </div>
        </div>
      </div>

      {libraryOpen && (
        <TemplateLibrary
          activeSession={activeSession}
          onClose={() => setLibraryOpen(false)}
          onImported={async (sid) => {
            setPendingSelectSid(sid);
            await onRefreshSurveys();
          }}
        />
      )}

      {compareOpen && surveys.length >= 2 && (
        <div ref={comparisonSectionRef}>
          <SurveyComparisonChart
            activeSession={activeSession}
            surveys={surveys}
            initialSurveyAId={selectedSurvey?.sid}
            onClose={() => setCompareOpen(false)}
          />
        </div>
      )}

      {selectedSurvey && selectedSurvey.active === 'Y' && (
        <div className="md:hidden">
          <SurveySummaryCharts
            surveyTitle={selectedSurvey.surveyls_title}
            surveyId={selectedSurvey.sid}
            isActive={true}
            summary={summary}
            loading={summaryLoading}
            error={summaryError}
            compact
            onCompareWithAnother={
              surveys.length >= 2
                ? () => {
                    setCompareOpen(true);
                    requestAnimationFrame(() => {
                      comparisonSectionRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      });
                    });
                  }
                : undefined
            }
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-5 lg:gap-6 items-start">
        <div className="md:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
          {filteredSurveys.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {surveys.length === 0
                  ? t('Ta instancja nie ma jeszcze żadnej ankiety. Zacznij od gotowego szablonu.')
                  : t('Brak ankiet pasujących do wybranych kryteriów.')}
              </p>
              {surveys.length === 0 && !libraryOpen && (
                <button
                  type="button"
                  onClick={() => setLibraryOpen(true)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <LibraryBig className="h-4 w-4" aria-hidden="true" />
                  <span>{t('Otwórz bibliotekę szablonów')}</span>
                </button>
              )}
              {(search.trim() !== '' || filter !== 'all') && surveys.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setFilter('all');
                  }}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {t('Wyczyść filtry')}
                </button>
              )}
            </div>
          ) : (
            filteredSurveys.map((survey) => {
              const isSelected = selectedSurvey?.sid === survey.sid;
              const isActive = survey.active === 'Y';
              const isMenuOpen = openQuickMenuSid === survey.sid;
              const titleText = survey.surveyls_title || t('Ankieta #{0}', survey.sid);

              return (
                <div
                  key={survey.sid}
                  className={`relative flex items-center justify-between gap-2 px-3 py-2.5 transition-colors ${isSelected
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setOpenQuickMenuSid(null);
                      setSelectedSurvey(survey);
                      setMobileDetailOpen(true);
                    }}
                    className="min-w-0 flex-1 text-left px-1.5 py-1.5 flex items-center justify-between gap-2 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {titleText}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        <span>SID {survey.sid}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            isActive
                              ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                              : 'text-amber-700 dark:text-amber-400 font-semibold'
                          }
                        >
                          {isActive ? t('Aktywna') : t('Nieaktywna')}
                        </span>
                        {survey.expires && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{t('Koniec:')}{' '}{survey.expires.slice(0, 10)}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </button>

                  <div
                    className="relative shrink-0"
                    data-quick-actions-root="true"
                  >
                    <button
                      type="button"
                      aria-label={t('Szybkie akcje dla ankiety {0}', titleText)}
                      aria-haspopup="menu"
                      aria-expanded={isMenuOpen}
                      title={t('Szybkie akcje')}
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenQuickMenuSid((prev) =>
                          prev === survey.sid ? null : survey.sid
                        );
                      }}
                      className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border transition-colors ${isMenuOpen
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                          : 'border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200'}`}
                    >
                      <MoreVertical className="h-4 w-4" aria-hidden="true" />
                    </button>

                    {isMenuOpen && (
                      <div
                        role="menu"
                        aria-label={t('Szybkie akcje: {0}', titleText)}
                        className="absolute right-0 top-full mt-1.5 z-30 w-56 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 shadow-xl space-y-0.5"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenQuickMenuSid(null);
                            onOpenParticipants(survey.sid);
                          }}
                          className="min-h-[44px] w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Users className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                          <span>{t('Edycja tokenów i uczestników')}</span>
                        </button>

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenQuickMenuSid(null);
                            setSelectedSurvey(survey);
                            setMobileDetailOpen(true);
                            requestAnimationFrame(() => {
                              statsSectionRef.current?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'start',
                              });
                            });
                          }}
                          className="min-h-[44px] w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <BarChart3 className="h-4 w-4 text-sky-600 shrink-0" aria-hidden="true" />
                          <span>{t('Statystyki i wykresy')}</span>
                        </button>

                        {surveys.length >= 2 && (
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setOpenQuickMenuSid(null);
                              setSelectedSurvey(survey);
                              setCompareOpen(true);
                              requestAnimationFrame(() => {
                                comparisonSectionRef.current?.scrollIntoView({
                                  behavior: 'smooth',
                                  block: 'start',
                                });
                              });
                            }}
                            className="min-h-[44px] w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <GitCompareArrows className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                            <span>{t('Porównaj na wykresie')}</span>
                          </button>
                        )}

                        {!isActive && (
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setOpenQuickMenuSid(null);
                              onScheduleSurvey(survey.sid);
                            }}
                            className="min-h-[44px] w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <CalendarClock className="h-4 w-4 text-amber-600 shrink-0" aria-hidden="true" />
                            <span>{t('Zaplanuj aktywację')}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="hidden md:block md:col-span-7 detail-pane-sticky">
          {detailContent || (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t('Wybierz ankietę z listy po lewej stronie, aby zarządzać aktywacją, statystykami i eksportem.')}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Bottom Sheet / Drawer for selected survey */}
      {mobileDetailOpen && selectedSurvey && (
        <div data-no-pull className="md:hidden fixed inset-0 z-50 flex items-end bg-black/50 backdrop-blur-sm">
          <div className="w-full max-h-[88vh] overflow-y-auto rounded-t-3xl bg-slate-50 dark:bg-slate-950 p-5 pb-8 shadow-2xl border-t border-slate-200 dark:border-slate-800">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-700" />
            {detailContent}
          </div>
        </div>
      )}
    </div>
  );
};
