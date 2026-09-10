package com.tinytaps.funpad.ui.games

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.tinytaps.funpad.R

private val traceables = ('A'..'Z').map { it.toString() } + (0..9).map { it.toString() }

@Composable
fun TracingScreen(onBack: () -> Unit) {
    var index by remember { mutableIntStateOf(0) }
    var paths by remember { mutableStateOf(listOf<List<Offset>>()) }
    var currentPath by remember { mutableStateOf(listOf<Offset>()) }

    fun nextLetter() {
        index = (index + 1) % traceables.size
        paths = emptyList()
        currentPath = emptyList()
    }

    fun clear() {
        paths = emptyList()
        currentPath = emptyList()
    }

    GameScaffold(onBack = onBack) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.background),
        ) {
            Text(
                text = "Trace It!",
                style = MaterialTheme.typography.headlineMedium,
                modifier = Modifier
                    .padding(top = 24.dp, start = 96.dp)
                    .align(Alignment.CenterHorizontally),
            )

            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
                    .padding(24.dp)
                    .background(Color.White)
                    .pointerInput(index) {
                        detectDragGestures(
                            onDragStart = { offset ->
                                currentPath = listOf(offset)
                            },
                            onDrag = { change, _ ->
                                change.consume()
                                currentPath = currentPath + change.position
                            },
                            onDragEnd = {
                                paths = paths + listOf(currentPath)
                                currentPath = emptyList()
                            },
                        )
                    },
            ) {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val guideText = traceables[index]
                    drawContext.canvas.nativeCanvas.apply {
                        val paint = android.graphics.Paint().apply {
                            color = android.graphics.Color.argb(60, 58, 58, 58)
                            textSize = size.height * 0.7f
                            textAlign = android.graphics.Paint.Align.CENTER
                            isFakeBoldText = true
                        }
                        val fm = paint.fontMetrics
                        val y = size.height / 2f - (fm.ascent + fm.descent) / 2f
                        drawText(guideText, size.width / 2f, y, paint)
                    }

                    val strokeStyle = Stroke(
                        width = 24f,
                        cap = StrokeCap.Round,
                        join = StrokeJoin.Round,
                    )
                    (paths + listOf(currentPath)).forEach { stroke ->
                        for (i in 0 until stroke.size - 1) {
                            drawLine(
                                color = Color(0xFF4FC3F7),
                                start = stroke[i],
                                end = stroke[i + 1],
                                strokeWidth = strokeStyle.width,
                                cap = strokeStyle.cap,
                            )
                        }
                    }
                }
            }

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                horizontalArrangement = Arrangement.SpaceEvenly,
            ) {
                Button(onClick = { clear() }) {
                    Text(stringResource(R.string.clear))
                }
                Button(onClick = { nextLetter() }) {
                    Text(stringResource(R.string.next_letter))
                }
            }
        }
    }
}
