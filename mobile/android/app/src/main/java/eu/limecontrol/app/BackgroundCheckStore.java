package eu.limecontrol.app;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.work.Constraints;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.TimeUnit;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/**
 * Sprawdzanie nowych odpowiedzi w tle (wersja 1.3).
 *
 * Kilka razy dziennie WorkManager uruchamia {@link BackgroundCheckWorker}: dla każdego profilu, w którym
 * użytkownik włączył tę funkcję, logowanie do LimeSurvey (get_session_key), liczba ukończonych odpowiedzi
 * aktywnych ankiet (get_summary) i powiadomienie, jeśli przybyło odpowiedzi.
 *
 * Hasło jest zaszyfrowane kluczem AES z Android Keystore (klucz nie opuszcza magazynu systemu, bez
 * biometrii, żeby zadanie w tle mogło go użyć). Stan i lista ankiet są w SharedPreferences; kopia zapasowa
 * aplikacji jest wyłączona (allowBackup=false). Nic nie wychodzi poza urządzenie i serwer LimeSurvey.
 */
final class BackgroundCheckStore {
    static final String WORK_NAME = "limecontrol-responses";
    static final String CHANNEL_ID = "limecontrol_responses";
    static final int MAX_SURVEYS = 20;
    private static final String PREFS = "limecontrol_background";
    private static final String STATE_KEY = "state";
    private static final String KEY_ALIAS = "limecontrol_background_password";
    private static final Object LOCK = new Object();

    private final Context context;

    BackgroundCheckStore(Context context) {
        this.context = context.getApplicationContext();
    }

    // ---- stan ----

    interface Change {
        void apply(JSONObject state) throws JSONException;
    }

    JSONObject load() {
        synchronized (LOCK) {
            return loadUnlocked();
        }
    }

    private JSONObject loadUnlocked() {
        String raw = prefs().getString(STATE_KEY, null);
        try {
            JSONObject state = raw == null ? new JSONObject() : new JSONObject(raw);
            if (!state.has("profiles")) state.put("profiles", new JSONObject());
            return state;
        } catch (JSONException e) {
            try {
                return new JSONObject().put("profiles", new JSONObject());
            } catch (JSONException impossible) {
                return new JSONObject();
            }
        }
    }

    void mutate(Change change) {
        synchronized (LOCK) {
            JSONObject state = loadUnlocked();
            try {
                change.apply(state);
            } catch (JSONException e) {
                return;
            }
            prefs().edit().putString(STATE_KEY, state.toString()).apply();
        }
    }

    JSONObject profile(String profileId) {
        JSONObject profiles = load().optJSONObject("profiles");
        return profiles == null ? null : profiles.optJSONObject(profileId);
    }

    private SharedPreferences prefs() {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    // ---- hasło (Android Keystore) ----

    private SecretKey key() throws Exception {
        KeyStore store = KeyStore.getInstance("AndroidKeyStore");
        store.load(null);
        if (store.containsAlias(KEY_ALIAS)) {
            return ((KeyStore.SecretKeyEntry) store.getEntry(KEY_ALIAS, null)).getSecretKey();
        }
        KeyGenerator generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        generator.init(new KeyGenParameterSpec.Builder(KEY_ALIAS, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(256)
            .build());
        return generator.generateKey();
    }

    boolean savePassword(String profileId, String password) {
        try {
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, key());
            byte[] encrypted = cipher.doFinal(password.getBytes(StandardCharsets.UTF_8));
            String value = Base64.encodeToString(cipher.getIV(), Base64.NO_WRAP) + ":" + Base64.encodeToString(encrypted, Base64.NO_WRAP);
            return prefs().edit().putString("password:" + profileId, value).commit();
        } catch (Exception e) {
            return false;
        }
    }

    String readPassword(String profileId) {
        String value = prefs().getString("password:" + profileId, null);
        if (value == null) return null;
        try {
            String[] parts = value.split(":", 2);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.DECRYPT_MODE, key(), new GCMParameterSpec(128, Base64.decode(parts[0], Base64.NO_WRAP)));
            return new String(cipher.doFinal(Base64.decode(parts[1], Base64.NO_WRAP)), StandardCharsets.UTF_8);
        } catch (Exception e) {
            return null;
        }
    }

    void deletePassword(String profileId) {
        prefs().edit().remove("password:" + profileId).apply();
    }

    // ---- harmonogram ----

    void schedule() {
        WorkManager manager = WorkManager.getInstance(context);
        if (!hasActiveProfiles()) {
            manager.cancelUniqueWork(WORK_NAME);
            return;
        }
        Constraints constraints = new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build();
        PeriodicWorkRequest request = new PeriodicWorkRequest.Builder(BackgroundCheckWorker.class, 3, TimeUnit.HOURS)
            .setConstraints(constraints)
            .setInitialDelay(3, TimeUnit.HOURS)
            .build();
        // KEEP: odświeżenie listy w aplikacji nie przesuwa terminu kolejnego sprawdzenia.
        manager.enqueueUniquePeriodicWork(WORK_NAME, ExistingPeriodicWorkPolicy.KEEP, request);
    }

    private boolean hasActiveProfiles() {
        JSONObject profiles = load().optJSONObject("profiles");
        if (profiles == null) return false;
        for (Iterator<String> it = profiles.keys(); it.hasNext(); ) {
            JSONObject profile = profiles.optJSONObject(it.next());
            if (profile != null && !profile.optBoolean("paused")) return true;
        }
        return false;
    }

    // ---- sprawdzanie ----

    static final class AuthException extends Exception {}

    static final class ServerException extends Exception {}

    void checkAll(boolean notify) {
        JSONObject profiles = load().optJSONObject("profiles");
        if (profiles == null) return;
        List<String> ids = new ArrayList<>();
        for (Iterator<String> it = profiles.keys(); it.hasNext(); ) ids.add(it.next());
        for (String id : ids) check(id, notify);
    }

    JSONObject check(String profileId, boolean notify) {
        JSONObject profile = profile(profileId);
        if (profile == null) return null;
        if (profile.optBoolean("paused")) return profile;
        String password = readPassword(profileId);
        if (password == null) return finish(profileId, "auth");

        String endpoint = profile.optString("rpcEndpoint");
        Map<Integer, Integer> counts = new HashMap<>();
        String error = null;
        try {
            Object keyValue = rpc(endpoint, "get_session_key",
                new JSONArray().put(profile.optString("username")).put(password).put(profile.optString("authPlugin", "Authdb")));
            if (!(keyValue instanceof String) || ((String) keyValue).isEmpty()) throw new AuthException();
            String sessionKey = (String) keyValue;
            try {
                JSONArray surveys = profile.optJSONArray("surveys");
                int limit = surveys == null ? 0 : Math.min(surveys.length(), MAX_SURVEYS);
                for (int i = 0; i < limit; i++) {
                    int sid = surveys.getJSONObject(i).getInt("sid");
                    Integer n = intValue(rpc(endpoint, "get_summary", new JSONArray().put(sessionKey).put(sid).put("completed_responses")));
                    // Nieaktywna ankieta zwraca {"status": …} zamiast liczby — pomijamy ją.
                    if (n != null) counts.put(sid, n);
                }
            } finally {
                try {
                    rpc(endpoint, "release_session_key", new JSONArray().put(sessionKey));
                } catch (Exception ignored) {
                    // klucz i tak wygaśnie na serwerze
                }
            }
        } catch (AuthException e) {
            return finish(profileId, "auth");
        } catch (ServerException | JSONException e) {
            error = "server";
        } catch (Exception e) {
            error = "network";
        }
        if (error != null) return finish(profileId, error);

        final List<JSONObject> gained = new ArrayList<>();
        final List<Integer> deltas = new ArrayList<>();
        final JSONObject[] updated = new JSONObject[1];
        mutate(state -> {
            JSONObject current = state.getJSONObject("profiles").optJSONObject(profileId);
            if (current == null) return;
            JSONArray surveys = current.optJSONArray("surveys");
            for (int i = 0; surveys != null && i < surveys.length(); i++) {
                JSONObject survey = surveys.getJSONObject(i);
                Integer n = counts.get(survey.getInt("sid"));
                if (n == null) continue;
                if (survey.has("count") && n > survey.getInt("count")) {
                    gained.add(new JSONObject(survey.toString()));
                    deltas.add(n - survey.getInt("count"));
                }
                survey.put("count", n);
            }
            current.put("lastCheckAt", (double) System.currentTimeMillis());
            current.remove("lastError");
            updated[0] = current;
        });
        // Przypięte do widżetu ankiety tego profilu dostają nowe liczby ukończonych odpowiedzi.
        HomeWidgetStore.updateCompleted(context, profileId, counts);
        if (notify && updated[0] != null && !gained.isEmpty()) post(updated[0], gained, deltas);
        return updated[0];
    }

    private JSONObject finish(String profileId, String error) {
        final JSONObject[] updated = new JSONObject[1];
        mutate(state -> {
            JSONObject current = state.getJSONObject("profiles").optJSONObject(profileId);
            if (current == null) return;
            current.put("lastCheckAt", (double) System.currentTimeMillis());
            current.put("lastError", error);
            // Złe hasło: kolejne próby mogłyby zablokować konto (ochrona przed zgadywaniem hasła
            // w LimeSurvey), więc sprawdzanie czeka, aż użytkownik włączy je ponownie w aplikacji.
            if ("auth".equals(error)) current.put("paused", true);
            updated[0] = current;
        });
        return updated[0];
    }

    private Object rpc(String endpoint, String method, JSONArray params) throws Exception {
        HttpURLConnection connection = (HttpURLConnection) new URL(endpoint).openConnection();
        connection.setConnectTimeout(20_000);
        connection.setReadTimeout(20_000);
        connection.setRequestMethod("POST");
        connection.setDoOutput(true);
        connection.setRequestProperty("Content-Type", "application/json");
        connection.setRequestProperty("Accept", "application/json");
        JSONObject body = new JSONObject()
            .put("jsonrpc", "2.0")
            .put("method", method)
            .put("params", params)
            .put("id", new Random().nextInt(100_000) + 1);
        try {
            try (OutputStream out = connection.getOutputStream()) {
                out.write(body.toString().getBytes(StandardCharsets.UTF_8));
            }
            int status = connection.getResponseCode();
            if (status < 200 || status >= 300) throw new ServerException();
            ByteArrayOutputStream buffer = new ByteArrayOutputStream();
            try (InputStream in = connection.getInputStream()) {
                byte[] chunk = new byte[8192];
                int read;
                while ((read = in.read(chunk)) != -1) buffer.write(chunk, 0, read);
            }
            JSONObject json;
            try {
                json = new JSONObject(buffer.toString("UTF-8"));
            } catch (JSONException e) {
                throw new ServerException();
            }
            if (json.has("error") && !json.isNull("error")) throw new ServerException();
            Object result = json.opt("result");
            if ("get_session_key".equals(method) && result instanceof JSONObject) {
                // LimeSurvey zwraca {"status": "Invalid user name or password"} przy złym haśle.
                String statusText = ((JSONObject) result).optString("status").toLowerCase();
                if (statusText.contains("password")) throw new AuthException();
                throw new ServerException();
            }
            return result;
        } finally {
            connection.disconnect();
        }
    }

    private static Integer intValue(Object value) {
        if (value instanceof Number) return ((Number) value).intValue();
        if (value instanceof String) {
            try {
                return Integer.parseInt(((String) value).trim());
            } catch (NumberFormatException e) {
                return null;
            }
        }
        return null;
    }

    // ---- powiadomienie ----

    private void post(JSONObject profile, List<JSONObject> gained, List<Integer> deltas) {
        NotificationManagerCompat manager = NotificationManagerCompat.from(context);
        if (!manager.areNotificationsEnabled()) return;
        JSONObject texts = load().optJSONObject("texts");
        String titleTemplate = texts != null ? texts.optString("title", "{0}") : "{0}";
        String bodyOne = texts != null ? texts.optString("bodyOne", "Nowe odpowiedzi w ankiecie „{0}”: +{1}.") : "Nowe odpowiedzi w ankiecie „{0}”: +{1}.";
        String bodyMany = texts != null ? texts.optString("bodyMany", "Nowe odpowiedzi: +{0} w {1} ankietach ({2}).") : "Nowe odpowiedzi: +{0} w {1} ankietach ({2}).";
        String channelName = texts != null ? texts.optString("channel", "Nowe odpowiedzi") : "Nowe odpowiedzi";

        NotificationManager system = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        system.createNotificationChannel(new NotificationChannel(CHANNEL_ID, channelName, NotificationManager.IMPORTANCE_DEFAULT));

        String body;
        String link;
        if (gained.size() == 1) {
            body = format(bodyOne, gained.get(0).optString("title"), String.valueOf(deltas.get(0)));
            link = gained.get(0).optString("link", "limecontrol://open");
        } else {
            int total = 0;
            StringBuilder names = new StringBuilder();
            for (int i = 0; i < gained.size(); i++) {
                total += deltas.get(i);
                if (i > 0) names.append(", ");
                names.append(gained.get(i).optString("title"));
            }
            body = format(bodyMany, String.valueOf(total), String.valueOf(gained.size()), names.toString());
            link = profile.optString("link", "limecontrol://open");
        }

        // Dotknięcie otwiera link limecontrol://open?… — ten sam mechanizm co kody QR i przypomnienia.
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(link)).setPackage(context.getPackageName());
        int id = notificationId(profile.optString("profileId"));
        PendingIntent pending = PendingIntent.getActivity(context, id, intent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        int icon = context.getResources().getIdentifier("ic_stat_limecontrol", "drawable", context.getPackageName());

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(icon != 0 ? icon : context.getApplicationInfo().icon)
            .setColor(0xFF15803D)
            .setContentTitle(format(titleTemplate, profile.optString("profileName")))
            .setContentText(body)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
            .setContentIntent(pending)
            .setAutoCancel(true);
        try {
            manager.notify(id, builder.build());
        } catch (SecurityException e) {
            // brak zgody POST_NOTIFICATIONS
        }
    }

    private static String format(String template, String... args) {
        String text = template;
        for (int i = 0; i < args.length; i++) text = text.replace("{" + i + "}", args[i]);
        return text;
    }

    /** Stały identyfikator powiadomienia profilu (nowe powiadomienie zastępuje poprzednie). */
    static int notificationId(String profileId) {
        long hash = 5381;
        for (byte b : profileId.getBytes(StandardCharsets.UTF_8)) hash = ((hash * 33) + (b & 0xff)) & 0xffffffffL;
        return 1_900_000_000 + (int) (hash % 100_000_000L);
    }
}
