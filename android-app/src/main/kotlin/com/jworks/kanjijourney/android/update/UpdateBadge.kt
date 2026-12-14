package com.jworks.kanjijourney.android.update

import android.widget.Toast
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch

/**
 * Version number + Update button, at the right end of every top bar (fleet rule, Jay 12-11):
 * "v1.4.92  ⟳ Update". The button fills in when a newer build is waiting; a tap installs the newest build.
 */
@Composable
fun UpdateBadge(modifier: Modifier = Modifier, ink: Color = LocalContentColor.current) {
    val state by AppUpdater.state.collectAsState()
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val waiting = state is AppUpdater.State.Available || state is AppUpdater.State.NeedsConfirm
    val busy = state is AppUpdater.State.Checking || state is AppUpdater.State.Downloading || state is AppUpdater.State.Installing
    val label = when (state) {
        is AppUpdater.State.Downloading, is AppUpdater.State.Installing -> "Updating…"
        is AppUpdater.State.Checking -> "Checking…"
        else -> "⟳ Update"
    }
    Row(modifier = modifier.padding(end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
        Text(
            text = "v${AppUpdater.currentVersionName}",
            fontSize = 11.sp,
            color = ink.copy(alpha = 0.75f),
        )
        Spacer(Modifier.width(6.dp))
        OutlinedButton(
            onClick = {
                if (busy) return@OutlinedButton
                scope.launch {
                    when (val result = AppUpdater.updateNow(context)) {
                        is AppUpdater.State.UpToDate ->
                            Toast.makeText(context, "You have the newest version (${result.versionName})", Toast.LENGTH_SHORT).show()
                        is AppUpdater.State.Failed ->
                            Toast.makeText(context, result.message, Toast.LENGTH_SHORT).show()
                        else -> Unit
                    }
                }
            },
            modifier = Modifier
                .defaultMinSize(minHeight = 40.dp)
                .semantics { contentDescription = if (waiting) "Update available. Install the newest version" else "Update" },
            shape = RoundedCornerShape(20.dp),
            border = BorderStroke(1.dp, ink.copy(alpha = if (waiting) 1f else 0.6f)),
            colors = ButtonDefaults.outlinedButtonColors(
                containerColor = if (waiting) Color.White else Color.Transparent,
                contentColor = if (waiting) Color(0xFFE65100) else ink,
            ),
            contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 12.dp, vertical = 0.dp),
        ) {
            Text(label, fontSize = 13.sp, fontWeight = if (waiting) FontWeight.Bold else FontWeight.Medium, maxLines = 1)
        }
    }
}
