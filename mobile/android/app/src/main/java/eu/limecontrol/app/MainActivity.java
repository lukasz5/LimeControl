package eu.limecontrol.app;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Wtyczki tej aplikacji (poza pakietami npm) trzeba zarejestrować przed startem mostu.
        registerPlugin(BackgroundCheckPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
