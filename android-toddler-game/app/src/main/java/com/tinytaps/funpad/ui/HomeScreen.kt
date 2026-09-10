package com.tinytaps.funpad.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.core.net.toUri
import com.tinytaps.funpad.R
import com.tinytaps.funpad.ads.BannerAdView
import com.tinytaps.funpad.ui.nav.FunPadDestinations

/** Update this once you have a real hosted privacy policy page. */
const val PRIVACY_POLICY_URL = "https://example.com/tiny-taps-fun-pad/privacy"

private data class GameTile(
    val titleRes: Int,
    val route: String,
    val color: Color,
)

private val tiles = listOf(
    GameTile(R.string.game_shapes, FunPadDestinations.SHAPES, Color(0xFF4FC3F7)),
    GameTile(R.string.game_sounds, FunPadDestinations.SOUNDS, Color(0xFFFF6FA5)),
    GameTile(R.string.game_tracing, FunPadDestinations.TRACING, Color(0xFF7ED957)),
    GameTile(R.string.game_puzzle, FunPadDestinations.PUZZLE, Color(0xFFB084F5)),
)

@Composable
fun HomeScreen(onNavigate: (String) -> Unit) {
    var showParentalGate by remember { mutableStateOf(false) }
    val context = LocalContext.current

    Column(modifier = Modifier.fillMaxSize()) {
        Column(modifier = Modifier.weight(1f).padding(24.dp)) {
            Text(
                text = stringResource(R.string.home_title),
                style = MaterialTheme.typography.displayLarge,
                modifier = Modifier.padding(bottom = 24.dp),
            )
            LazyVerticalGrid(
                columns = GridCells.Fixed(2),
                horizontalArrangement = Arrangement.spacedBy(16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
                contentPadding = PaddingValues(bottom = 16.dp),
            ) {
                items(tiles) { tile ->
                    GameTileCard(tile = tile, onClick = { onNavigate(tile.route) })
                }
            }
            TextButton(onClick = { showParentalGate = true }) {
                Text("For Parents", style = MaterialTheme.typography.bodyLarge)
            }
        }
        BannerAdView()
    }

    if (showParentalGate) {
        ParentalGateDialog(
            onConfirm = {
                showParentalGate = false
                context.startActivity(
                    android.content.Intent(android.content.Intent.ACTION_VIEW, PRIVACY_POLICY_URL.toUri())
                )
            },
            onDismiss = { showParentalGate = false },
        )
    }
}

@Composable
private fun GameTileCard(tile: GameTile, onClick: () -> Unit) {
    Box(
        modifier = Modifier
            .aspectRatio(1f)
            .fillMaxWidth()
            .background(tile.color, RoundedCornerShape(28.dp))
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            text = stringResource(tile.titleRes),
            style = MaterialTheme.typography.headlineMedium,
            color = Color.White,
            modifier = Modifier.padding(12.dp),
        )
    }
}
