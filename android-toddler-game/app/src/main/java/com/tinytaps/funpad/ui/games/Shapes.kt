package com.tinytaps.funpad.ui.games

import androidx.compose.foundation.Canvas
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path

enum class ShapeKind { CIRCLE, SQUARE, TRIANGLE, STAR }

/** Draws a simple, bold, toddler-friendly shape filled with [color]. No image assets needed. */
@Composable
fun ShapeIcon(kind: ShapeKind, color: Color, modifier: Modifier = Modifier) {
    Canvas(modifier = modifier) {
        val w = size.width
        val h = size.height
        when (kind) {
            ShapeKind.CIRCLE -> drawCircle(color = color, radius = w.coerceAtMost(h) / 2f)
            ShapeKind.SQUARE -> drawRect(color = color, size = size)
            ShapeKind.TRIANGLE -> {
                val path = Path().apply {
                    moveTo(w / 2f, 0f)
                    lineTo(w, h)
                    lineTo(0f, h)
                    close()
                }
                drawPath(path, color = color)
            }
            ShapeKind.STAR -> {
                val cx = w / 2f
                val cy = h / 2f
                val outerR = w.coerceAtMost(h) / 2f
                val innerR = outerR * 0.45f
                val path = Path()
                for (i in 0 until 10) {
                    val angle = Math.PI / 5 * i - Math.PI / 2
                    val r = if (i % 2 == 0) outerR else innerR
                    val x = cx + (r * Math.cos(angle)).toFloat()
                    val y = cy + (r * Math.sin(angle)).toFloat()
                    if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
                }
                path.close()
                drawPath(path, color = color)
            }
        }
    }
}

/** Center point helper used for simple containment tests. */
fun Offset.distanceTo(other: Offset): Float {
    val dx = x - other.x
    val dy = y - other.y
    return kotlin.math.sqrt(dx * dx + dy * dy)
}
