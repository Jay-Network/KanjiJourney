package com.jworks.kanjijourney.android.update

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.os.Build
import android.util.Log
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest

/**
 * Self-update from the fleet's tailnet-only feed (Jay 12-14: "automatically updated or updatable with an
 * update button"). The feed is <base>/<app>/latest.json:
 *   {"package": "...", "versionName": "1.4.92", "versionCode": 1004092, "apk": "x.apk", "sha256": "...", "size": N}
 * with "apk" relative to latest.json. Plain Kotlin + PackageInstaller, no extra library, so other JWorks
 * Android apps can copy this file, UpdateWorker, InstallResultReceiver and UpdateBadge as they are; only
 * [Config] changes per app.
 *
 * An app that updates itself needs no tap when it holds REQUEST_INSTALL_PACKAGES ("install unknown apps"),
 * declares UPDATE_PACKAGES_WITHOUT_USER_ACTION and targets API 34+ on Android 16 (PackageInstaller docs).
 * Otherwise Android asks once with its own dialog, which is shown only after a tap on Update.
 */
object AppUpdater {

    data class Config(
        val feedUrl: String,
        val currentVersionCode: Long,
        val currentVersionName: String,
    )

    data class Release(val versionName: String, val versionCode: Long, val apkUrl: String, val sha256: String, val size: Long)

    sealed interface State {
        data object Idle : State
        data object Checking : State
        data class UpToDate(val versionName: String) : State
        data class Available(val release: Release) : State
        data class Downloading(val release: Release) : State
        data class Installing(val release: Release) : State
        /** Android wants a tap on its own dialog; the badge stays tinted until the update is installed. */
        data class NeedsConfirm(val release: Release) : State
        data class Failed(val message: String) : State
    }

    private const val TAG = "AppUpdater"
    const val ACTION_INSTALL_RESULT = "com.jworks.update.INSTALL_RESULT"
    const val EXTRA_USER_STARTED = "user_started"
    const val PREFS = "app_updater"
    const val KEY_RELAUNCH = "relaunch_after_update"

    private val _state = MutableStateFlow<State>(State.Idle)
    val state: StateFlow<State> = _state

    private val lock = Mutex()
    private var config: Config? = null

    /** True while an activity of this app is started; set from MainActivity.onStart/onStop. */
    @Volatile var appInFront: Boolean = false

    fun init(config: Config) { this.config = config }

    val currentVersionName: String get() = config?.currentVersionName ?: ""

    internal fun setState(state: State) { _state.value = state }

    /** Reads latest.json. Returns the newer release, or null when this build is the newest. */
    suspend fun check(): Release? = withContext(Dispatchers.IO) {
        val cfg = config ?: return@withContext null
        _state.value = State.Checking
        try {
            val json = JSONObject(httpGetText(cfg.feedUrl))
            val release = Release(
                versionName = json.getString("versionName"),
                versionCode = json.getLong("versionCode"),
                apkUrl = URL(URL(cfg.feedUrl), json.getString("apk")).toString(),
                sha256 = json.getString("sha256").lowercase(),
                size = json.optLong("size", -1),
            )
            if (release.versionCode > cfg.currentVersionCode) {
                _state.value = State.Available(release)
                release
            } else {
                _state.value = State.UpToDate(cfg.currentVersionName)
                null
            }
        } catch (e: Exception) {
            Log.w(TAG, "check failed: ${e.javaClass.simpleName}: ${e.message}")
            _state.value = State.Failed("Could not reach the update server")
            null
        }
    }

    /** The header button: check, then download and install the newest build at once. */
    suspend fun updateNow(context: Context): State = lock.withLock {
        val release = check() ?: return@withLock _state.value
        downloadAndInstall(context.applicationContext, release, userStarted = true)
        _state.value
    }

    /**
     * Background path ("never while he is using it"): installs only while no screen of this app is open,
     * checked again just before the commit. Not tied to the phone's screen: Jay's phones stay awake on the
     * charger, so a screen-off rule would never fire there (jayhub:32, 12-14; JayHealth 0.7.3 does the same).
     */
    suspend fun updateInBackground(context: Context): Boolean = lock.withLock {
        val release = check() ?: return@withLock false
        if (appInFront) {
            Log.i(TAG, "update ${release.versionName} waits: the app is open")
            return@withLock false
        }
        downloadAndInstall(context.applicationContext, release, userStarted = false)
    }

    private suspend fun downloadAndInstall(context: Context, release: Release, userStarted: Boolean): Boolean {
        val apk = try {
            _state.value = State.Downloading(release)
            download(context, release)
        } catch (e: Exception) {
            Log.w(TAG, "download failed: ${e.javaClass.simpleName}: ${e.message}")
            _state.value = State.Failed("Download failed")
            return false
        }
        return try {
            _state.value = State.Installing(release)
            install(context, apk, release, userStarted)
            true
        } catch (e: Exception) {
            Log.w(TAG, "install failed: ${e.javaClass.simpleName}: ${e.message}")
            _state.value = State.Failed("Install failed")
            false
        }
    }

    private suspend fun download(context: Context, release: Release): File = withContext(Dispatchers.IO) {
        val dir = File(context.cacheDir, "updates").apply { mkdirs() }
        val target = File(dir, "update-${release.versionCode}.apk")
        if (target.exists() && sha256(target) == release.sha256) return@withContext target
        dir.listFiles()?.forEach { it.delete() } // only this app's own downloaded update files
        val part = File(dir, "update-${release.versionCode}.part")
        val conn = open(release.apkUrl)
        try {
            conn.inputStream.use { input -> part.outputStream().use { input.copyTo(it, 64 * 1024) } }
        } finally {
            conn.disconnect()
        }
        if (release.size > 0 && part.length() != release.size) error("size ${part.length()} != ${release.size}")
        val digest = sha256(part)
        if (digest != release.sha256) { part.delete(); error("sha256 mismatch") }
        if (!part.renameTo(target)) error("rename failed")
        target
    }

    private suspend fun install(context: Context, apk: File, release: Release, userStarted: Boolean) = withContext(Dispatchers.IO) {
        val installer = context.packageManager.packageInstaller
        val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL).apply {
            setAppPackageName(context.packageName)
            setSize(apk.length())
            if (Build.VERSION.SDK_INT >= 31) setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED)
            if (Build.VERSION.SDK_INT >= 33) setPackageSource(PackageInstaller.PACKAGE_SOURCE_DOWNLOADED_FILE)
        }
        val sessionId = installer.createSession(params)
        installer.openSession(sessionId).use { session ->
            session.openWrite("base.apk", 0, apk.length()).use { out ->
                apk.inputStream().use { it.copyTo(out, 64 * 1024) }
                session.fsync(out)
            }
            val intent = Intent(context, InstallResultReceiver::class.java)
                .setAction(ACTION_INSTALL_RESULT)
                .putExtra(EXTRA_USER_STARTED, userStarted)
                .putExtra("versionName", release.versionName)
            // Mutable: the installer adds the status extras to this intent.
            val flags = PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0)
            val pending = PendingIntent.getBroadcast(context, sessionId, intent, flags)
            // He tapped Update: say the app closes for a moment, and offer "tap to open" after (UpdatedReceiver)
            context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putBoolean(KEY_RELAUNCH, userStarted).commit()
            if (userStarted) withContext(Dispatchers.Main) {
                android.widget.Toast.makeText(context, "Installing v${release.versionName}. The app closes for a moment; open it again.", android.widget.Toast.LENGTH_LONG).show()
            }
            if (!userStarted && appInFront) {
                // He opened the app while the update downloaded: leave it for later.
                session.abandon()
                _state.value = State.Available(release)
                Log.i(TAG, "update ${release.versionName} left for later: the app was opened")
                return@withContext
            }
            Log.i(TAG, "committing ${release.versionName} (session $sessionId, user=$userStarted)")
            session.commit(pending.intentSender)
        }
    }

    private fun open(url: String): HttpURLConnection =
        (URL(url).openConnection() as HttpURLConnection).apply {
            connectTimeout = 15_000
            readTimeout = 60_000
            useCaches = false
            setRequestProperty("Cache-Control", "no-cache")
        }

    private fun httpGetText(url: String): String {
        val conn = open(url)
        try {
            if (conn.responseCode != 200) error("HTTP ${conn.responseCode}")
            return conn.inputStream.bufferedReader().readText()
        } finally {
            conn.disconnect()
        }
    }

    private fun sha256(file: File): String {
        val md = MessageDigest.getInstance("SHA-256")
        file.inputStream().use { input ->
            val buf = ByteArray(64 * 1024)
            while (true) { val n = input.read(buf); if (n < 0) break; md.update(buf, 0, n) }
        }
        return md.digest().joinToString("") { "%02x".format(it) }
    }

    /** versionCode from "major.minor.patch": 1.4.92 -> 1004092 (same rule as build.gradle.kts and the feed). */
    fun versionCodeOf(versionName: String): Long {
        val p = versionName.trim().split(".").map { it.toLong() }
        return p[0] * 1_000_000 + p[1] * 1_000 + p[2]
    }
}
