package eu.limecontrol.app;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Most JS ↔ natywne sprawdzanie odpowiedzi w tle (src/services/backgroundCheck.ts). */
@CapacitorPlugin(name = "BackgroundCheck")
public class BackgroundCheckPlugin extends Plugin {
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private BackgroundCheckStore store;

    @Override
    public void load() {
        store = new BackgroundCheckStore(getContext());
    }

    @PluginMethod
    public void enable(PluginCall call) {
        String profileId = call.getString("profileId");
        String password = call.getString("password");
        String endpoint = call.getString("rpcEndpoint");
        String username = call.getString("username");
        if (isEmpty(profileId) || isEmpty(password) || endpoint == null || username == null) {
            call.reject("Missing profile data");
            return;
        }
        if (!store.savePassword(profileId, password)) {
            call.reject("Keystore write failed");
            return;
        }
        JSONArray surveys = parseSurveys(call);
        JSONObject texts = call.getObject("texts");
        store.mutate(state -> {
            JSONObject profiles = state.getJSONObject("profiles");
            JSONObject previous = profiles.optJSONObject(profileId);
            JSONObject profile = new JSONObject()
                .put("profileId", profileId)
                .put("profileName", call.getString("profileName", profileId))
                .put("rpcEndpoint", endpoint)
                .put("username", username)
                .put("authPlugin", call.getString("authPlugin", "Authdb"))
                .put("link", call.getString("link", "limecontrol://open"))
                .put("surveys", merge(surveys, previous == null ? null : previous.optJSONArray("surveys")))
                .put("paused", false);
            if (previous != null && previous.has("lastCheckAt")) profile.put("lastCheckAt", previous.get("lastCheckAt"));
            profiles.put(profileId, profile);
            if (texts != null) state.put("texts", texts);
        });
        store.schedule();
        call.resolve(status(profileId));
    }

    @PluginMethod
    public void disable(PluginCall call) {
        String profileId = call.getString("profileId");
        if (profileId == null) {
            call.reject("Missing profileId");
            return;
        }
        store.deletePassword(profileId);
        store.mutate(state -> state.getJSONObject("profiles").remove(profileId));
        store.schedule();
        call.resolve(status(profileId));
    }

    @PluginMethod
    public void update(PluginCall call) {
        String profileId = call.getString("profileId");
        if (profileId == null) {
            call.reject("Missing profileId");
            return;
        }
        boolean hasSurveys = call.getArray("surveys") != null;
        JSONArray surveys = parseSurveys(call);
        JSONObject texts = call.getObject("texts");
        String name = call.getString("profileName");
        String link = call.getString("link");
        store.mutate(state -> {
            JSONObject profile = state.getJSONObject("profiles").optJSONObject(profileId);
            if (profile == null) return;
            if (hasSurveys) profile.put("surveys", merge(surveys, profile.optJSONArray("surveys")));
            if (name != null) profile.put("profileName", name);
            if (link != null) profile.put("link", link);
            if (texts != null) state.put("texts", texts);
        });
        store.schedule();
        call.resolve(status(profileId));
    }

    @PluginMethod
    public void status(PluginCall call) {
        call.resolve(status(call.getString("profileId", "")));
    }

    @PluginMethod
    public void checkNow(PluginCall call) {
        String profileId = call.getString("profileId");
        if (profileId == null) {
            call.reject("Missing profileId");
            return;
        }
        boolean notify = Boolean.TRUE.equals(call.getBoolean("notify", false));
        executor.execute(() -> {
            store.check(profileId, notify);
            call.resolve(status(profileId));
        });
    }

    private JSObject status(String profileId) {
        JSObject result = new JSObject();
        JSONObject profile = store.profile(profileId);
        if (profile == null) {
            result.put("enabled", false);
            return result;
        }
        result.put("enabled", true);
        result.put("paused", profile.optBoolean("paused"));
        JSONArray surveys = profile.optJSONArray("surveys");
        result.put("surveys", surveys == null ? 0 : surveys.length());
        if (profile.has("lastCheckAt")) result.put("lastCheckAt", profile.optDouble("lastCheckAt"));
        if (profile.has("lastError")) result.put("lastError", profile.optString("lastError"));
        return result;
    }

    private JSONArray parseSurveys(PluginCall call) {
        JSONArray result = new JSONArray();
        JSArray items = call.getArray("surveys");
        if (items == null) return result;
        for (int i = 0; i < items.length(); i++) {
            JSONObject item = items.optJSONObject(i);
            if (item == null) continue;
            int sid = item.optInt("sid", -1);
            if (sid < 0) continue;
            try {
                result.put(new JSONObject()
                    .put("sid", sid)
                    .put("title", item.optString("title", "#" + sid))
                    .put("link", item.optString("link", "limecontrol://open")));
            } catch (JSONException ignored) {
                // pomijamy uszkodzony wpis
            }
        }
        return result;
    }

    /** Nowa lista ankiet z zachowaniem ostatnich liczb odpowiedzi (bez tego każda lista dawałaby „nowe” odpowiedzi). */
    private static JSONArray merge(JSONArray fresh, JSONArray old) throws JSONException {
        Map<Integer, Integer> counts = new HashMap<>();
        for (int i = 0; old != null && i < old.length(); i++) {
            JSONObject survey = old.getJSONObject(i);
            if (survey.has("count")) counts.put(survey.getInt("sid"), survey.getInt("count"));
        }
        JSONArray result = new JSONArray();
        for (int i = 0; i < fresh.length(); i++) {
            JSONObject survey = new JSONObject(fresh.getJSONObject(i).toString());
            Integer count = counts.get(survey.getInt("sid"));
            if (count != null) survey.put("count", count);
            result.put(survey);
        }
        return result;
    }

    private static boolean isEmpty(String value) {
        return value == null || value.isEmpty();
    }
}
