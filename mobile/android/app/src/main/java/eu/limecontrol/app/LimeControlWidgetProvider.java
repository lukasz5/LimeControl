package eu.limecontrol.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.text.format.DateFormat;
import android.text.format.DateUtils;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.NumberFormat;
import java.util.Date;

/**
 * Widżet LimeControl: do 4 ankiet przypiętych w aplikacji, z liczbą odpowiedzi ukończonych i niepełnych,
 * stanem ankiety i czasem aktualizacji. Dotknięcie wiersza otwiera ankietę (link limecontrol://open?…&sid=…).
 * Dane: {@link HomeWidgetStore}. Teksty pochodzą z aplikacji; do pierwszego uruchomienia aplikacji widżet
 * używa zasobów (język systemu).
 */
public class LimeControlWidgetProvider extends AppWidgetProvider {
    private static final int[] ROWS = { R.id.widget_row_1, R.id.widget_row_2, R.id.widget_row_3, R.id.widget_row_4 };
    private static final int[] TITLES = { R.id.widget_title_1, R.id.widget_title_2, R.id.widget_title_3, R.id.widget_title_4 };
    private static final int[] STATUSES = { R.id.widget_status_1, R.id.widget_status_2, R.id.widget_status_3, R.id.widget_status_4 };
    private static final int[] COMPLETED = { R.id.widget_completed_1, R.id.widget_completed_2, R.id.widget_completed_3, R.id.widget_completed_4 };
    private static final int[] INCOMPLETE = { R.id.widget_incomplete_1, R.id.widget_incomplete_2, R.id.widget_incomplete_3, R.id.widget_incomplete_4 };

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        RemoteViews views = build(context);
        for (int id : ids) manager.updateAppWidget(id, views);
    }

    static RemoteViews build(Context context) {
        JSONObject state = HomeWidgetStore.load(context);
        JSONObject texts = state.optJSONObject("texts");
        JSONArray items = state.optJSONArray("items");
        int count = items == null ? 0 : Math.min(items.length(), ROWS.length);
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_surveys);

        views.setTextViewText(R.id.widget_header, text(context, texts, "title", R.string.widget_title));
        views.setOnClickPendingIntent(R.id.widget_header, openApp(context));
        views.setViewVisibility(R.id.widget_empty, count == 0 ? View.VISIBLE : View.GONE);
        views.setTextViewText(R.id.widget_empty, text(context, texts, "empty", R.string.widget_empty));
        views.setOnClickPendingIntent(R.id.widget_empty, openApp(context));

        NumberFormat numbers = NumberFormat.getIntegerInstance();
        double newest = 0;
        long now = System.currentTimeMillis();
        for (int i = 0; i < ROWS.length; i++) {
            if (i >= count) {
                views.setViewVisibility(ROWS[i], View.GONE);
                continue;
            }
            JSONObject item = items.optJSONObject(i);
            if (item == null) {
                views.setViewVisibility(ROWS[i], View.GONE);
                continue;
            }
            views.setViewVisibility(ROWS[i], View.VISIBLE);
            views.setTextViewText(TITLES[i], item.optString("title", "#" + item.optInt("sid")));
            String status = status(context, texts, item, now);
            views.setViewVisibility(STATUSES[i], status == null ? View.GONE : View.VISIBLE);
            views.setTextViewText(STATUSES[i], status == null ? "" : status);
            views.setTextViewText(COMPLETED[i], item.has("completed") ? numbers.format(item.optLong("completed")) : "—");
            if (item.has("incomplete")) {
                views.setViewVisibility(INCOMPLETE[i], View.VISIBLE);
                views.setTextViewText(INCOMPLETE[i], "+" + numbers.format(item.optLong("incomplete")) + " "
                    + text(context, texts, "incomplete", R.string.widget_incomplete));
            } else {
                views.setViewVisibility(INCOMPLETE[i], View.GONE);
            }
            views.setOnClickPendingIntent(ROWS[i], openLink(context, item.optString("link", "limecontrol://open"), i));
            newest = Math.max(newest, item.optDouble("updatedAt", 0));
        }

        if (newest > 0) {
            Date date = new Date((long) newest);
            String when = DateUtils.isToday((long) newest)
                ? DateFormat.getTimeFormat(context).format(date)
                : DateFormat.getMediumDateFormat(context).format(date) + " " + DateFormat.getTimeFormat(context).format(date);
            views.setTextViewText(R.id.widget_updated, text(context, texts, "updated", R.string.widget_updated).replace("{0}", when));
            views.setViewVisibility(R.id.widget_updated, View.VISIBLE);
        } else {
            views.setViewVisibility(R.id.widget_updated, View.GONE);
        }
        return views;
    }

    private static String status(Context context, JSONObject texts, JSONObject item, long now) {
        if (!item.optBoolean("active")) return text(context, texts, "inactive", R.string.widget_inactive);
        if (item.has("expires") && item.optDouble("expires") <= now) return text(context, texts, "ended", R.string.widget_ended);
        String label = item.optString("expiresLabel", "");
        if (!label.isEmpty()) return text(context, texts, "until", R.string.widget_until).replace("{0}", label);
        return null;
    }

    private static String text(Context context, JSONObject texts, String key, int fallback) {
        String value = texts == null ? "" : texts.optString(key, "");
        return value.isEmpty() ? context.getString(fallback) : value;
    }

    private static PendingIntent openLink(Context context, String link, int index) {
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(link))
            .setPackage(context.getPackageName())
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(context, 100 + index, intent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private static PendingIntent openApp(Context context) {
        Intent intent = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        if (intent == null) intent = new Intent(context, MainActivity.class);
        return PendingIntent.getActivity(context, 99, intent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }
}
