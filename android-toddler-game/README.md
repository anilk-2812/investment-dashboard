# Tiny Taps Fun Pad

A simple Android activity app for toddlers (~2–5 years old), built with Kotlin +
Jetpack Compose. Four mini-games, all drawn with vector shapes and emoji (no
image assets to license or manage):

- **Shapes & Colors** — tap the shape that matches the one shown.
- **Animal Sounds** — tap an animal/object to hear its name spoken aloud.
- **Trace It!** — finger-trace letters A–Z and numbers 0–9 over a guide.
- **Sort It!** — drag shapes into the matching bin.

A banner ad (Google AdMob) sits at the bottom of the home screen as the
monetization path.

## ⚠️ What this project does and doesn't include

This was built in a sandboxed environment **without an Android SDK and without
access to Google's Maven repository** (both were blocked by the environment's
network policy), so **the code has not been compiled or run**. Everything here
follows standard, well-documented Android/Compose/AdMob APIs, but you should:

1. Open the project in **Android Studio** (Iguana/Koala or newer).
2. Let Gradle sync — it will download the Android SDK components, AndroidX,
   Compose, and Play Services Ads libraries automatically.
3. Fix any small issues Android Studio's inspector flags (there may be minor
   version-compatibility tweaks needed) and run it on an emulator or device.
4. Actually play all four games on a phone/tablet and on a small-screen
   device before shipping — verify touch targets are big enough for small
   fingers and that nothing is cut off.

## Project layout

```
android-toddler-game/
├── app/
│   ├── build.gradle.kts        # dependencies: Compose, Navigation, AdMob
│   └── src/main/
│       ├── AndroidManifest.xml # AdMob app ID, permissions
│       ├── java/com/tinytaps/funpad/
│       │   ├── MainActivity.kt
│       │   ├── ads/AdManager.kt        # child-directed AdMob config + BannerAdView
│       │   ├── ui/                     # theme, home screen, parental gate
│       │   └── ui/games/               # the four mini-games
│       └── res/                        # strings, colors, launcher icon (vector)
├── build.gradle.kts / settings.gradle.kts / gradlew*
```

## Before you publish: required setup (you must do these — they need your
own accounts/credentials)

### 1. AdMob account (the actual revenue path)
1. Create an account at https://admob.google.com (needs a Google account).
2. Create a new app in AdMob → get a real **App ID** and a **Banner ad unit ID**.
3. Replace the two placeholder IDs:
   - `app/src/main/AndroidManifest.xml` → `com.google.android.gms.ads.APPLICATION_ID`
   - `app/src/main/java/com/tinytaps/funpad/ads/AdManager.kt` → `BANNER_AD_UNIT_ID`
     (currently set to Google's public **test** ad unit; keep the test ID
     while developing, swap only for your release build).
4. In AdMob, tag the app/ad units as **"Made for families" / child-directed**
   to match the code, which already sets
   `TAG_FOR_CHILD_DIRECTED_TREATMENT_TRUE` and `MAX_AD_CONTENT_RATING_G`.
   This matters: serving non-family ads to a kids app violates Play policy.
5. Do **not** click your own ads or ask others to — Google will ban the
   AdMob account (and any revenue) for invalid traffic.

### 2. Google Play Developer account
1. Register at https://play.google.com/console (one-time $25 fee).
2. In Play Console, complete the **"Made for Families"** declaration:
   - Content rating questionnaire → target audience includes children.
   - Ads declaration → confirm ads comply with the Families Ad Program
     (only certified families-safe ad networks/SDKs allowed — AdMob
     qualifies when configured as above).
   - Data safety form → describe what data the app collects (this app
     collects none beyond what the Google Mobile Ads SDK itself requires
     for basic, non-personalized ads under child-directed treatment).
3. You need a **hosted, public privacy policy URL**. Update
   `PRIVACY_POLICY_URL` in `HomeScreen.kt` to point to it (you can host a
   simple static page for free on GitHub Pages, for example). It must
   disclose AdMob's use and link to Google's privacy policy.
4. Generate a signing key and build a **release App Bundle (.aab)**:
   ```
   keytool -genkey -v -keystore release-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias tinytaps
   ./gradlew bundleRelease
   ```
   Configure signing in `app/build.gradle.kts` (a `signingConfigs` block
   referencing the keystore) before running `bundleRelease` — do not commit
   the keystore or its passwords to git. Better: let Android Studio's
   "Generate Signed Bundle" wizard do this and enable **Play App Signing**
   so Google manages your upload key.
5. Prepare store listing assets: app icon (already have a simple vector
   one — consider commissioning a nicer one), at least 2 phone screenshots,
   a feature graphic (1024×500), short/full description.
6. Submit for review. Kids-category apps get extra policy scrutiny — expect
   it to take longer than a normal app review.

### 3. Ongoing compliance (Play Families Policy / COPPA)
- No behavioral/interest-based ad targeting for children — already handled
  by the child-directed AdMob config.
- No links out of the app without a parental gate — the "For Parents" link
  on the home screen already uses a simple math-problem gate
  (`ParentalGate.kt`) before opening the privacy policy.
- No social features, external purchases, or data collection beyond what's
  strictly necessary.
- If you ever add interstitial or rewarded ads, be extra careful: accidental
  taps by toddlers are a common complaint/policy risk. Banner ads (what's
  implemented here) are the lower-risk choice to start with.

## Realistic expectations on ad revenue

Toddler/kids apps typically earn low eCPMs because of the ad-network
restrictions above (no personalized targeting). Revenue scales with daily
active users, not app quality alone — plan for organic growth (ASO: good
screenshots, keywords, icon) rather than expecting meaningful income from a
first release with no marketing.

## Suggested next steps for you (or ask me to keep going)

- Open in Android Studio and actually run/test each mini-game.
- Add real sound effects (currently "Animal Sounds" uses on-device
  text-to-speech instead of audio files, so there's nothing to license).
- Consider hiring/commissioning better character art if you want a more
  polished look than the flat vector shapes/emoji used here.
- Add more content (more letters/rounds, difficulty levels) once the core
  loop is validated with real toddlers.
