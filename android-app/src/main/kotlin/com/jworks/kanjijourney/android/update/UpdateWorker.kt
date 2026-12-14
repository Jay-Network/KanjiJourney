package com.jworks.kanjijourney.android.update

import android.content.Context
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import java.util.concurrent.TimeUnit

/** Checks the feed every few hours and installs a newer build while the phone is not in use. */
class UpdateWorker(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {

    override suspend fun doWork(): Result {
        AppUpdater.updateInBackground(applicationContext)
        return Result.success()
    }

    companion object {
        private const val NAME = "app-self-update"

        fun schedule(context: Context, hours: Long = 3) {
            val request = PeriodicWorkRequestBuilder<UpdateWorker>(hours, TimeUnit.HOURS)
                .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
                .build()
            WorkManager.getInstance(context)
                .enqueueUniquePeriodicWork(NAME, ExistingPeriodicWorkPolicy.KEEP, request)
        }

        /** One extra check a little after he leaves the app, so an update lands the same evening. */
        fun scheduleSoon(context: Context, minutes: Long = 10) {
            val request = OneTimeWorkRequestBuilder<UpdateWorker>()
                .setInitialDelay(minutes, TimeUnit.MINUTES)
                .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
                .build()
            WorkManager.getInstance(context).enqueueUniqueWork("$NAME-soon", ExistingWorkPolicy.REPLACE, request)
        }
    }
}
