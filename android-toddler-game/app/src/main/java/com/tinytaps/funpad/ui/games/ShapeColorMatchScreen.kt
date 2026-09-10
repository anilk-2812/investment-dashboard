package com.tinytaps.funpad.ui.games

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import kotlin.random.Random

private data class ShapeSpec(val kind: ShapeKind, val color: Color)

private val allColors = listOf(
    Color(0xFF4FC3F7), Color(0xFFFF6FA5), Color(0xFF7ED957), Color(0xFFFFC947),
)

private fun randomTarget(): ShapeSpec =
    ShapeSpec(ShapeKind.entries.random(), allColors.random())

private fun choicesFor(target: ShapeSpec): List<ShapeSpec> {
    val choices = mutableListOf(target)
    while (choices.size < 3) {
        val candidate = randomTarget()
        if (choices.none { it.kind == candidate.kind && it.color == candidate.color }) {
            choices.add(candidate)
        }
    }
    return choices.shuffled()
}

@Composable
fun ShapeColorMatchScreen(onBack: () -> Unit) {
    var target by remember { mutableStateOf(randomTarget()) }
    var choices by remember { mutableStateOf(choicesFor(target)) }
    var round by remember { mutableIntStateOf(0) }
    var showCelebration by remember { mutableStateOf(false) }
    var feedback by remember { mutableStateOf("") }

    GameScaffold(onBack = onBack) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.background)
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                text = "Find this shape!",
                style = MaterialTheme.typography.headlineMedium,
                modifier = Modifier.padding(top = 64.dp, bottom = 16.dp),
            )
            ShapeIcon(kind = target.kind, color = target.color, modifier = Modifier.size(120.dp))

            if (feedback.isNotEmpty()) {
                Text(
                    text = feedback,
                    style = MaterialTheme.typography.bodyLarge,
                    modifier = Modifier.padding(top = 16.dp),
                )
            }

            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(top = 32.dp),
                horizontalArrangement = Arrangement.SpaceEvenly,
            ) {
                choices.forEach { choice ->
                    ShapeIcon(
                        kind = choice.kind,
                        color = choice.color,
                        modifier = Modifier
                            .size(100.dp)
                            .background(Color.White, RoundedCornerShape(20.dp))
                            .padding(8.dp)
                            .clickable {
                                if (choice.kind == target.kind && choice.color == target.color) {
                                    round++
                                    feedback = ""
                                    if (round % 5 == 0) {
                                        showCelebration = true
                                    } else {
                                        target = randomTarget()
                                        choices = choicesFor(target)
                                    }
                                } else {
                                    feedback = "Try again!"
                                }
                            },
                    )
                }
            }
        }

        if (showCelebration) {
            CelebrationOverlay(onPlayAgain = {
                showCelebration = false
                feedback = ""
                target = randomTarget()
                choices = choicesFor(target)
            })
        }
    }
}
