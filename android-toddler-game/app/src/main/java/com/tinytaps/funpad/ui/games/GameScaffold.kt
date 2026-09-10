package com.tinytaps.funpad.ui.games

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.tinytaps.funpad.R

@Composable
fun GameScaffold(
    onBack: () -> Unit,
    content: @Composable () -> Unit,
) {
    Box(modifier = Modifier.fillMaxSize()) {
        content()
        Button(
            onClick = onBack,
            shape = CircleShape,
            modifier = Modifier
                .padding(16.dp)
                .size(64.dp)
                .align(Alignment.TopStart),
        ) {
            Text("<", style = MaterialTheme.typography.headlineMedium)
        }
    }
}

@Composable
fun CelebrationOverlay(onPlayAgain: () -> Unit) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0x99000000)),
        contentAlignment = Alignment.Center,
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                text = "⭐ " + stringResource(R.string.great_job) + " ⭐",
                style = MaterialTheme.typography.displayLarge,
                color = Color.White,
            )
            Button(onClick = onPlayAgain, modifier = Modifier.padding(top = 24.dp)) {
                Text(stringResource(R.string.play_again), style = MaterialTheme.typography.bodyLarge)
            }
        }
    }
}
