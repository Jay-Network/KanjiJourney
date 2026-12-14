package com.jworks.kanjijourney.android

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import com.jworks.kanjijourney.android.service.ForceUpgradeChecker
import com.jworks.kanjijourney.android.service.UpgradeCheckState
import com.jworks.kanjijourney.android.ui.forceupgrade.ForceUpgradeScreen
import com.jworks.kanjijourney.android.ui.navigation.KanjiJourneyNavHost
import com.jworks.kanjijourney.android.ui.theme.KanjiJourneyTheme
import com.jworks.kanjijourney.core.data.SyncOnEarnJCoinRepository
import com.jworks.kanjijourney.android.update.AppUpdater
import com.jworks.kanjijourney.android.update.UpdateWorker
import dagger.hilt.android.AndroidEntryPoint
import javax.inject.Inject
import androidx.lifecycle.lifecycleScope
import kotlinx.coroutines.launch

private const val KEY_EARN_RETRY_VERSION = "earn_retry_reset_version"

@AndroidEntryPoint
class MainActivity : ComponentActivity() {

    // Sends queued J Coin earns each time the app comes to the front (BUG-023)
    @Inject lateinit var jCoinSync: SyncOnEarnJCoinRepository

    private val deepLinkUri = mutableStateOf<Uri?>(null)
    private var upgradeState by mutableStateOf<UpgradeCheckState>(UpgradeCheckState.Checking)

    override fun onStart() {
        super.onStart()
        // Self-update (task #53): mark the app as in use and refresh the header's Update button
        AppUpdater.appInFront = true
        lifecycleScope.launch { AppUpdater.check() }
        // First start of each new version: earns that ran out of retries in an older build get another
        // round before the sync, so they do not stay stuck on the phone forever (BUG-034)
        val prefs = getSharedPreferences("kanjijourney_prefs", MODE_PRIVATE)
        if (prefs.getString(KEY_EARN_RETRY_VERSION, null) != BuildConfig.VERSION_NAME) {
            lifecycleScope.launch {
                jCoinSync.retryFailedEarns()
                prefs.edit().putString(KEY_EARN_RETRY_VERSION, BuildConfig.VERSION_NAME).apply()
                jCoinSync.syncSoon()
            }
        } else {
            jCoinSync.syncSoon()
        }
    }

    override fun onStop() {
        super.onStop()
        AppUpdater.appInFront = false
        // A newer build installs a little after he leaves the app, once the screen is off
        UpdateWorker.scheduleSoon(this)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        val splashScreen = installSplashScreen()
        splashScreen.setKeepOnScreenCondition { upgradeState is UpgradeCheckState.Checking }
        super.onCreate(savedInstanceState)
        handleDeepLink(intent)
        enableEdgeToEdge()
        setContent {
            KanjiJourneyTheme {
                LaunchedEffect(Unit) {
                    upgradeState = ForceUpgradeChecker.check(BuildConfig.VERSION_NAME)
                }

                when (val state = upgradeState) {
                    is UpgradeCheckState.Checking -> {
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .background(Color.Black)
                        )
                    }
                    is UpgradeCheckState.UpdateRequired -> {
                        ForceUpgradeScreen(
                            message = state.message,
                            storeUrl = state.storeUrl
                        )
                    }
                    is UpgradeCheckState.UpToDate -> {
                        KanjiJourneyNavHost(
                            deepLinkUri = deepLinkUri.value,
                            onDeepLinkConsumed = { deepLinkUri.value = null }
                        )
                    }
                }
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        handleDeepLink(intent)
    }

    private fun handleDeepLink(intent: Intent?) {
        val uri = intent?.data ?: return
        if (uri.scheme == "kanjijourney") {
            deepLinkUri.value = uri
        }
    }
}
