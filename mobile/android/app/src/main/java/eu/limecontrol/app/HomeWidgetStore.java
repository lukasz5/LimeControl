package eu.limecontrol.app;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.Map;

/**
 * Widżet na ekranie głównym (wersja 1.3) — dane współdzielone z aplikacją.
 *
 * Aplikacja zapisuje przypięte ankiety (tytuł, stan, termin, liczby odpowiedzi) i teksty w języku
 * aplikacji (src/services/homeWidget.ts). Widżet ({@link LimeControlWidgetProvider}) tylko je wyświetla:
 * nie łączy się z serwerem i nie zna hasła. Liczby aktualizuje też sprawdzanie odpowiedzi w tle.
 */
final class HomeWidgetStore {
    private static final String PREFS = "limecontrol_widget";
    private static final String KEY = "state";
    private static final Object LOCK = new Object();

    private HomeWidgetStore() {}

    static JSONObject load(Context context) {
        synchronized (LOCK) {
            return loadUnlocked(context);
        }
    }

    private static JSONObject loadUnlocked(Context context) {
        String raw = prefs(context).getString(KEY, null);
        try {
            JSONObject state = raw == null ? new JSONObject() : new JSONObject(raw);
            if (!state.has("items")) state.put("items", new JSONArray());
            return state;
        } catch (JSONException e) {
            return new JSONObject();
        }
    }

    static void save(Context context, JSONObject state) {
        synchronized (LOCK) {
            prefs(context).edit().putString(KEY, state.toString()).apply();
        }
        refresh(context);
    }

    /** Liczby ukończonych odpowiedzi z zadania w tle (niepełne zostają z ostatniego odświeżenia w aplikacji). */
    static void updateCompleted(Context context, String profileId, Map<Integer, Integer> counts) {
        if (counts.isEmpty()) return;
        boolean changed = false;
        synchronized (LOCK) {
            JSONObject state = loadUnlocked(context);
            JSONArray items = state.optJSONArray("items");
            double now = System.currentTimeMillis();
            for (int i = 0; items != null && i < items.length(); i++) {
                JSONObject item = items.optJSONObject(i);
                if (item == null || !profileId.equals(item.optString("profileId"))) continue;
                Integer n = counts.get(item.optInt("sid", -1));
                if (n == null) continue;
                try {
                    item.put("completed", n).put("updatedAt", now);
                    changed = true;
                } catch (JSONException ignored) {
                    // pomijamy uszkodzony wpis
                }
            }
            if (changed) prefs(context).edit().putString(KEY, state.toString()).apply();
        }
        if (changed) refresh(context);
    }

    /** Odświeża wszystkie widżety LimeControl na ekranie głównym. */
    static void refresh(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, LimeControlWidgetProvider.class));
        if (ids.length == 0) return;
        Intent intent = new Intent(context, LimeControlWidgetProvider.class)
            .setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE)
            .putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids);
        context.sendBroadcast(intent);
    }

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }
}
