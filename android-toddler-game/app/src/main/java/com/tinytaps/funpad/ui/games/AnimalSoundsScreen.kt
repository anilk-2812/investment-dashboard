package com.tinytaps.funpad.ui.games

import android.speech.tts.TextToSpeech
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import kotlinx.coroutines.delay
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import java.util.Locale

private data class Critter(val emoji: String, val name: String, val sound: String, val color: Color)

private val critters = listOf(
    Critter("🐶", "Dog", "Woof woof!", Color(0xFF4FC3F7)),
    Critter("🐱", "Cat", "Meow!", Color(0xFFFF6FA5)),
    Critter("🐮", "Cow", "Moo!", Color(0xFF7ED957)),
    Critter("🦆", "Duck", "Quack quack!", Color(0xFFFFC947)),
    Critter("🐘", "Elephant", "Toot!", Color(0xFFB084F5)),
    Critter("🚗", "Car", "Vroom vroom!", Color(0xFF4FC3F7)),
    Critter("🔔", "Bell", "Ding a ling!", Color(0xFFFF6FA5)),
    Critter("🐸", "Frog", "Ribbit!", Color(0xFF7ED957)),
)

@Composable
fun AnimalSoundsScreen(onBack: () -> Unit) {
    val context = LocalContext.current
    var tts by remember { mutableStateOf<TextToSpeech?>(null) }

    DisposableEffect(Unit) {
        val instance = TextToSpeech(context) { }
        tts = instance
        onDispose {
            instance.stop()
            instance.shutdown()
        }
    }

    GameScaffold(onBack = onBack) {
        LazyVerticalGrid(
            columns = GridCells.Fixed(3),
            contentPadding = androidx.compose.foundation.layout.PaddingValues(
                start = 16.dp, end = 16.dp, top = 96.dp, bottom = 16.dp
            ),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.background),
        ) {
            items(critters) { critter ->
                CritterTile(critter) {
                    tts?.language = Locale.US
                    tts?.speak(
                        "${critter.name} says ${critter.sound}",
                        TextToSpeech.QUEUE_FLUSH,
                        null,
                        critter.name,
                    )
                }
            }
        }
    }
}

@Composable
private fun CritterTile(critter: Critter, onTap: () -> Unit) {
    var pressed by remember { mutableStateOf(false) }
    val scale by animateFloatAsState(
        targetValue = if (pressed) 1.15f else 1f,
        animationSpec = spring(dampingRatio = Spring.DampingRatioMediumBouncy),
        label = "critterScale",
    )

    Box(
        modifier = Modifier
            .aspectRatio(1f)
            .graphicsLayer(scaleX = scale, scaleY = scale)
            .background(critter.color, RoundedCornerShape(20.dp))
            .clickable {
                pressed = true
                onTap()
            },
        contentAlignment = Alignment.Center,
    ) {
        Text(text = critter.emoji, fontSize = 48.sp)
    }

    LaunchedEffect(pressed) {
        if (pressed) {
            delay(200)
            pressed = false
        }
    }
}
