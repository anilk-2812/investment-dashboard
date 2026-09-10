package com.tinytaps.funpad.ui.nav

import androidx.compose.runtime.Composable
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.tinytaps.funpad.ui.HomeScreen
import com.tinytaps.funpad.ui.games.AnimalSoundsScreen
import com.tinytaps.funpad.ui.games.PuzzleSortScreen
import com.tinytaps.funpad.ui.games.ShapeColorMatchScreen
import com.tinytaps.funpad.ui.games.TracingScreen

@Composable
fun AppNavHost(navController: NavHostController = rememberNavController()) {
    NavHost(navController = navController, startDestination = FunPadDestinations.HOME) {
        composable(FunPadDestinations.HOME) {
            HomeScreen(onNavigate = { route -> navController.navigate(route) })
        }
        composable(FunPadDestinations.SHAPES) {
            ShapeColorMatchScreen(onBack = { navController.popBackStack() })
        }
        composable(FunPadDestinations.SOUNDS) {
            AnimalSoundsScreen(onBack = { navController.popBackStack() })
        }
        composable(FunPadDestinations.TRACING) {
            TracingScreen(onBack = { navController.popBackStack() })
        }
        composable(FunPadDestinations.PUZZLE) {
            PuzzleSortScreen(onBack = { navController.popBackStack() })
        }
    }
}
