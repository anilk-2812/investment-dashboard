package com.tinytaps.funpad.ui

import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.res.stringResource
import com.tinytaps.funpad.R
import kotlin.random.Random

/**
 * A simple arithmetic challenge that a toddler cannot solve, gating anything
 * that leaves the app (privacy policy link, store listing, etc.) as required
 * by Google Play's Families Policy.
 */
@Composable
fun ParentalGateDialog(
    onConfirm: () -> Unit,
    onDismiss: () -> Unit,
) {
    val a = remember { Random.nextInt(2, 9) }
    val b = remember { Random.nextInt(2, 9) }
    var showError by rememberSaveable { mutableIntStateOf(0) }

    val options = remember {
        val correct = a + b
        val wrongOptions = mutableSetOf<Int>()
        while (wrongOptions.size < 2) {
            val candidate = correct + Random.nextInt(-4, 5)
            if (candidate != correct && candidate > 0) wrongOptions.add(candidate)
        }
        (wrongOptions + correct).shuffled()
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(stringResource(R.string.parental_gate_title)) },
        text = {
            Text(
                stringResource(R.string.parental_gate_body, a, b) +
                    if (showError > 0) "\n" + stringResource(R.string.parental_gate_wrong) else ""
            )
        },
        confirmButton = {
            options.forEach { option ->
                TextButton(onClick = {
                    if (option == a + b) onConfirm() else showError++
                }) {
                    Text(option.toString())
                }
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text(stringResource(R.string.parental_gate_cancel))
            }
        }
    )
}
