package com.tinytaps.funpad.ui.games

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.toSize
import kotlin.math.roundToInt

private data class SortItem(val id: Int, val kind: ShapeKind, val color: Color)

private val binSpecs = listOf(
    ShapeKind.CIRCLE to Color(0xFF4FC3F7),
    ShapeKind.SQUARE to Color(0xFF7ED957),
    ShapeKind.STAR to Color(0xFFFF6FA5),
)

private fun freshItems() = binSpecs.mapIndexed { i, (kind, color) -> SortItem(i, kind, color) }.shuffled()

@Composable
fun PuzzleSortScreen(onBack: () -> Unit) {
    var items by remember { mutableStateOf(freshItems()) }
    var solvedIds by remember { mutableStateOf(setOf<Int>()) }
    var binRects by remember { mutableStateOf(mapOf<ShapeKind, Rect>()) }
    val allSolved = solvedIds.size == items.size

    GameScaffold(onBack = onBack) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.background),
        ) {
            Text(
                text = "Sort the shapes!",
                style = MaterialTheme.typography.headlineMedium,
                modifier = Modifier
                    .padding(top = 24.dp, bottom = 8.dp)
                    .align(Alignment.CenterHorizontally),
            )

            // Bins
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 24.dp, vertical = 16.dp),
                horizontalArrangement = Arrangement.SpaceEvenly,
            ) {
                binSpecs.forEach { (kind, color) ->
                    Box(
                        modifier = Modifier
                            .size(90.dp)
                            .background(color.copy(alpha = 0.25f), RoundedCornerShape(16.dp))
                            .onGloballyPositioned { coords ->
                                binRects = binRects + (kind to coords.boundsInRoot())
                            },
                        contentAlignment = Alignment.Center,
                    ) {
                        ShapeIcon(kind = kind, color = color, modifier = Modifier.size(50.dp))
                    }
                }
            }

            // Draggable pieces
            Box(modifier = Modifier.fillMaxSize()) {
                items.forEach { item ->
                    if (item.id !in solvedIds) {
                        DraggablePiece(
                            item = item,
                            binRects = binRects,
                            onSolved = { solvedIds = solvedIds + item.id },
                        )
                    }
                }
            }
        }

        AnimatedVisibility(visible = allSolved) {
            CelebrationOverlay(onPlayAgain = {
                items = freshItems()
                solvedIds = emptySet()
            })
        }
    }
}

@Composable
private fun DraggablePiece(
    item: SortItem,
    binRects: Map<ShapeKind, Rect>,
    onSolved: () -> Unit,
) {
    var slotPosition by remember { mutableStateOf(Offset.Zero) }
    var pieceSize by remember { mutableStateOf(Offset.Zero) }
    var dragOffset by remember { mutableStateOf(Offset.Zero) }
    var captured by remember { mutableStateOf(false) }

    Box(
        modifier = Modifier
            .offset {
                IntOffset(dragOffset.x.roundToInt(), dragOffset.y.roundToInt())
            }
            .padding(start = (24 + item.id * 110).dp, top = 24.dp)
            .size(90.dp)
            .background(Color.White, RoundedCornerShape(16.dp))
            .onGloballyPositioned { coords ->
                if (!captured) {
                    slotPosition = coords.positionInRoot() - dragOffset
                    val size = coords.size.toSize()
                    pieceSize = Offset(size.width, size.height)
                    captured = true
                }
            }
            .pointerInput(item.id) {
                detectDragGestures(
                    onDrag = { change, dragAmount ->
                        change.consume()
                        dragOffset += dragAmount
                    },
                    onDragEnd = {
                        val center = slotPosition + dragOffset + Offset(pieceSize.x / 2f, pieceSize.y / 2f)
                        val targetBin = binRects[item.kind]
                        if (targetBin != null && targetBin.contains(center)) {
                            onSolved()
                        } else {
                            dragOffset = Offset.Zero
                        }
                    },
                )
            },
        contentAlignment = Alignment.Center,
    ) {
        ShapeIcon(kind = item.kind, color = item.color, modifier = Modifier.size(56.dp))
    }
}
