# Brainstorms Education — Standalone Android App (Site Runner APK)

This is a **100% native Android WebView app** (not a Chrome Custom Tab or WebAPK).
When installed on Android, there is **NO URL bar** and **NO "Running in Chrome" banner** at the top.

## Included Features
- Fullscreen standalone WebView (`NoActionBar` theme)
- Real Brainstorms Education launcher icon
- Hardware Back button navigates inside the app first
- WhatsApp (`wa.me`), email (`mailto:`), and phone (`tel:`) open directly in their native apps
- Pull-to-refresh and thin orange loading bar
- Clean offline screen with Retry button

## Build Your APK (2 Options)

### Option 1: Free Cloud Build (No Android Studio / No PC Required)
1. Create a new repository on GitHub and upload all files from this folder (including the hidden `.github/workflows/build-apk.yml` file).
2. Open the **Actions** tab on GitHub and run **Build Brainstorms APK**.
3. After ~2 minutes, download **`brainstorms-education-apk`** and unzip it to get **`app-debug.apk`**.
4. Transfer `app-debug.apk` to your Android phone and install it.

### Option 2: Android Studio
1. Open this folder in **Android Studio**.
2. Wait for Gradle sync to finish.
3. Click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
4. Your APK will be created at `app/build/outputs/apk/debug/app-debug.apk`.

## Changing the Website URL
Edit `app/src/main/res/values/strings.xml` and update `<string name="app_url">...</string>`.
