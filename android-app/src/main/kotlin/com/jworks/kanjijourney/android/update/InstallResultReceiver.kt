package com.jworks.kanjijourney.android.update

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.os.Build
import android.util.Log

/** Receives the PackageInstaller result for a self-update started by [AppUpdater]. */
class InstallResultReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != AppUpdater.ACTION_INSTALL_RESULT) return
        val status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)
        val message = intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE)
        val userStarted = intent.getBooleanExtra(AppUpdater.EXTRA_USER_STARTED, false)
        val versionName = intent.getStringExtra("versionName") ?: ""
        Log.i("AppUpdater", "install result $status ($message) for $versionName, user=$userStarted")
        when (status) {
            PackageInstaller.STATUS_PENDING_USER_ACTION -> {
                val confirm: Intent? = if (Build.VERSION.SDK_INT >= 33) {
                    intent.getParcelableExtra(Intent.EXTRA_INTENT, Intent::class.java)
                } else {
                    @Suppress("DEPRECATION") intent.getParcelableExtra(Intent.EXTRA_INTENT)
                }
                val current = AppUpdater.state.value
                val release = when (current) {
                    is AppUpdater.State.Installing -> current.release
                    is AppUpdater.State.Downloading -> current.release
                    else -> null
                }
                if (release != null) AppUpdater.setState(AppUpdater.State.NeedsConfirm(release))
                // Android's own "update this app?" dialog only after he tapped Update, never from the background.
                if (userStarted && confirm != null && AppUpdater.appInFront) {
                    context.startActivity(confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                }
            }
            PackageInstaller.STATUS_SUCCESS -> AppUpdater.setState(AppUpdater.State.UpToDate(versionName))
            else -> AppUpdater.setState(AppUpdater.State.Failed(message ?: "Install failed ($status)"))
        }
    }
}
