package eu.limecontrol.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import androidx.work.OneTimeWorkRequest;
import androidx.work.WorkManager;

/**
 * Tylko build debug: uruchamia od razu ten sam Worker co zadanie okresowe (WorkManager odmawia
 * wymuszenia pracy okresowej przed terminem). Test:
 * adb shell am broadcast -n eu.limecontrol.app/.BackgroundCheckDebugReceiver
 */
public class BackgroundCheckDebugReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        WorkManager.getInstance(context).enqueue(OneTimeWorkRequest.from(BackgroundCheckWorker.class));
    }
}
