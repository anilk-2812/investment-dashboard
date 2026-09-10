package com.tinytaps.funpad.ads

import android.content.Context
import android.view.ViewGroup
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.viewinterop.AndroidView
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.AdSize
import com.google.android.gms.ads.AdView
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.RequestConfiguration

/**
 * Test banner unit ID from Google — safe to ship while developing.
 * Replace with your own AdMob banner unit ID (created with "Child-directed" /
 * "Made for Families" tagging) before publishing a real release.
 */
private const val TEST_BANNER_AD_UNIT_ID = "ca-app-pub-3940256099942544/6300978111"

/**
 * Set this to your real AdMob banner ad unit ID before release.
 * Leave the test ID in place for all local testing — using your live ID
 * during development risks Google flagging your account for invalid traffic.
 */
const val BANNER_AD_UNIT_ID = TEST_BANNER_AD_UNIT_ID

object AdManager {
    private var initialized = false

    /**
     * Initializes the Mobile Ads SDK and, critically for a toddler app, tells
     * Google to treat every ad request as child-directed (COPPA) and to only
     * serve content rated "G". Call once from Application/Activity startup,
     * before any AdView loads a request.
     */
    fun initialize(context: Context) {
        if (initialized) return
        initialized = true

        val requestConfiguration = RequestConfiguration.Builder()
            .setTagForChildDirectedTreatment(RequestConfiguration.TAG_FOR_CHILD_DIRECTED_TREATMENT_TRUE)
            .setTagForUnderAgeOfConsent(RequestConfiguration.TAG_FOR_UNDER_AGE_OF_CONSENT_TRUE)
            .setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_G)
            .build()
        MobileAds.setRequestConfiguration(requestConfiguration)

        MobileAds.initialize(context.applicationContext) {}
    }
}

@Composable
fun BannerAdView(modifier: Modifier = Modifier) {
    AndroidView(
        modifier = modifier.fillMaxWidth(),
        factory = { context ->
            AdView(context).apply {
                layoutParams = ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.WRAP_CONTENT
                )
                setAdSize(AdSize.BANNER)
                adUnitId = BANNER_AD_UNIT_ID
                loadAd(AdRequest.Builder().build())
            }
        }
    )
}
