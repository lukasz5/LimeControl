package eu.limecontrol.app;

import android.content.Context;

import androidx.annotation.NonNull;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

/** Zadanie WorkManagera: sprawdzenie nowych odpowiedzi we wszystkich włączonych profilach. */
public class BackgroundCheckWorker extends Worker {
    public BackgroundCheckWorker(@NonNull Context context, @NonNull WorkerParameters params) {
        super(context, params);
    }

    @NonNull
    @Override
    public Result doWork() {
        new BackgroundCheckStore(getApplicationContext()).checkAll(true);
        return Result.success();
    }
}
