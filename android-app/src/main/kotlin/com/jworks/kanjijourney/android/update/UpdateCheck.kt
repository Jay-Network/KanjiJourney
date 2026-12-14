package com.jworks.kanjijourney.android.update

import com.jworks.kanjijourney.android.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

/**
 * Read-only look at the fleet's update feed (tailnet only; jayhub:32). Nothing installs from inside the
 * app: the fleet puts each published build on the phone over its connection when the phone is idle
 * (jayhub:131's ruling 12-14 03:21, after Play Protect flagged a self-installing app).
 */
object UpdateCheck {
    sealed interface Result {
        data object UpToDate : Result
        data class Newer(val versionName: String) : Result
        data object Unreachable : Result
    }

    private val _newer = MutableStateFlow<String?>(null)
    /** The newer version waiting for this phone, or null. */
    val newer: StateFlow<String?> = _newer

    suspend fun check(): Result = withContext(Dispatchers.IO) {
        try {
            val conn = (URL(BuildConfig.UPDATE_FEED_URL).openConnection() as HttpURLConnection).apply {
                connectTimeout = 10_000; readTimeout = 15_000; useCaches = false
                setRequestProperty("Cache-Control", "no-cache")
            }
            val text = try {
                if (conn.responseCode != 200) return@withContext Result.Unreachable
                conn.inputStream.bufferedReader().use { it.readText() }
            } finally { conn.disconnect() }
            val json = JSONObject(text)
            if (json.getLong("versionCode") > BuildConfig.VERSION_CODE) {
                val name = json.getString("versionName")
                _newer.value = name
                Result.Newer(name)
            } else {
                _newer.value = null
                Result.UpToDate
            }
        } catch (_: Exception) {
            Result.Unreachable
        }
    }
}
