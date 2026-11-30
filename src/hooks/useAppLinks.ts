import { useEffect, useRef } from 'react';
import { isNativeApp } from '../platform';
import { parseAppLink, type AppLink } from '../services/appLinks';
import { linkFromNotificationExtra } from '../services/surveyReminders';

/**
 * Aplikacja mobilna: linki `limecontrol://open?…` — zarówno ten, którym uruchomiono aplikację,
 * jak i te otwarte, gdy już działa (np. kod QR zeskanowany aparatem systemu) — oraz dotknięte
 * przypomnienia o terminach ankiet, które niosą taki sam link.
 */
export function useAppLinks(onLink: (link: AppLink) => void): void {
  const handler = useRef(onLink);
  handler.current = onLink;

  useEffect(() => {
    if (!isNativeApp()) return;
    let cancelled = false;
    let remove: (() => void) | null = null;

    const deliver = (url: string | undefined) => {
      const link = url ? parseAppLink(url) : null;
      if (link && !cancelled) handler.current(link);
    };

    void import('@capacitor/app')
      .then(async ({ App }) => {
        const handle = await App.addListener('appUrlOpen', (event) => deliver(event.url));
        if (cancelled) {
          void handle.remove();
          return;
        }
        remove = () => void handle.remove();
        const launch = await App.getLaunchUrl();
        deliver(launch?.url);
      })
      .catch(() => {
        // brak wtyczki — linki nie są obsługiwane
      });

    let removeNotification: (() => void) | null = null;
    void import('@capacitor/local-notifications')
      .then(async ({ LocalNotifications }) => {
        const handle = await LocalNotifications.addListener('localNotificationActionPerformed', (event) => {
          deliver(linkFromNotificationExtra(event.notification.extra) ?? undefined);
        });
        if (cancelled) void handle.remove();
        else removeNotification = () => void handle.remove();
      })
      .catch(() => {
        // brak wtyczki powiadomień
      });

    return () => {
      cancelled = true;
      remove?.();
      removeNotification?.();
    };
  }, []);
}
