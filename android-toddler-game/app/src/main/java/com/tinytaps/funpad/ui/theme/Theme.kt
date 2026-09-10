package com.tinytaps.funpad.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

private val FunPadColorScheme = lightColorScheme(
    primary = SkyBlue,
    secondary = BubblegumPink,
    tertiary = GrassGreen,
    background = CreamBackground,
    surface = CreamBackground,
    onPrimary = CharcoalText,
    onSecondary = CharcoalText,
    onBackground = CharcoalText,
    onSurface = CharcoalText,
)

private val FunPadTypography = Typography(
    displayLarge = TextStyle(fontWeight = FontWeight.Bold, fontSize = 40.sp),
    headlineMedium = TextStyle(fontWeight = FontWeight.Bold, fontSize = 28.sp),
    bodyLarge = TextStyle(fontWeight = FontWeight.Medium, fontSize = 20.sp),
    labelLarge = TextStyle(fontWeight = FontWeight.Bold, fontSize = 18.sp),
)

@Composable
fun TinyTapsFunPadTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = FunPadColorScheme,
        typography = FunPadTypography,
        content = content,
    )
}
