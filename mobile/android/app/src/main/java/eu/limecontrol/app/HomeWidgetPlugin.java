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

/** Most JS ↔ widżet na ekranie głównym (src/services/homeWidget.ts). */
@CapacitorPlugin(name = "HomeWidget")
public class HomeWidgetPlugin extends Plugin {
    @PluginMethod
    public void getItems(PluginCall call) {
        JSONObject state = HomeWidgetStore.load(getContext());
        JSArray items;
        try {
            items = new JSArray(state.optJSONArray("items") == null ? "[]" : state.optJSONArray("items").toString());
        } catch (JSONException e) {
            items = new JSArray();
        }
        JSObject result = new JSObject();
        result.put("items", items);
        call.resolve(result);
    }

    @PluginMethod
    public void setItems(PluginCall call) {
        JSArray items = call.getArray("items", new JSArray());
        JSObject texts = call.getObject("texts");
        try {
            JSONObject state = new JSONObject().put("items", new JSONArray(items.toString()));
            JSONObject previous = HomeWidgetStore.load(getContext()).optJSONObject("texts");
            if (texts != null) state.put("texts", new JSONObject(texts.toString()));
            else if (previous != null) state.put("texts", previous);
            HomeWidgetStore.save(getContext(), state);
            call.resolve();
        } catch (JSONException e) {
            call.reject("Invalid widget data");
        }
    }
}
