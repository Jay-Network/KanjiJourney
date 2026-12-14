package com.jworks.kanjijourney.android.update

import android.widget.Toast
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.OutlinedButton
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
import com.jworks.kanjijourney.android.BuildConfig
import kotlinx.coroutines.launch

/**
 * Version number + Update button, at the right end of every top bar (fleet rule, Jay 12-11):
 * "v1.4.97  ⟳ Update". The fleet installs new builds over the phone's connection when the phone is idle,
 * so the button only checks: it fills in white when a newer build is waiting, and a tap says which.
 */
@Composable
fun UpdateBadge(modifier: Modifier = Modifier, ink: Color = LocalContentColor.current) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val newer by UpdateCheck.newer.collectAsState()
    val waiting = newer != null
    Row(modifier = modifier.padding(end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
        Text(text = "v${BuildConfig.VERSION_NAME}", fontSize = 11.sp, color = ink.copy(alpha = 0.75f))
        Spacer(Modifier.width(6.dp))
        OutlinedButton(
            onClick = {
                scope.launch {
                    val message = when (val result = UpdateCheck.check()) {
                        is UpdateCheck.Result.Newer -> "Version ${result.versionName} is ready. It installs by itself the next time the phone is idle."
                        UpdateCheck.Result.UpToDate -> "You have the newest version (${BuildConfig.VERSION_NAME})."
                        UpdateCheck.Result.Unreachable -> "Could not check for updates right now."
                    }
                    Toast.makeText(context, message, Toast.LENGTH_LONG).show()
                }
            },
            modifier = Modifier
                .defaultMinSize(minHeight = 40.dp)
                .semantics { contentDescription = if (waiting) "Update waiting: version $newer" else "Check for updates" },
            shape = RoundedCornerShape(20.dp),
            border = BorderStroke(1.dp, ink.copy(alpha = if (waiting) 1f else 0.6f)),
            colors = ButtonDefaults.outlinedButtonColors(
                containerColor = if (waiting) Color.White else Color.Transparent,
                contentColor = if (waiting) Color(0xFFE65100) else ink,
            ),
            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 0.dp),
        ) {
            Text("⟳ Update", fontSize = 13.sp, fontWeight = if (waiting) FontWeight.Bold else FontWeight.Medium, maxLines = 1)
        }
    }
}
