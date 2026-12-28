# Brainstorms Education — Standalone iOS App (iPhone & iPad)

This is a **100% native SwiftUI + WKWebView iOS app** (not a Safari shortcut).
It runs fullscreen with **no Safari URL bar** and **no browser banner**.

## Included Features
- Fullscreen native `WKWebView` with swipe-back / swipe-forward gestures
- Real Brainstorms Education App Icon (1024×1024)
- Pull-to-refresh and linear loading indicator
- WhatsApp (`wa.me`), email (`mailto:`), and phone (`tel:`) open directly in native apps
- Clean offline screen with Retry button

## Build Options

### Option 1: Open in Xcode (MacBook / Mac) — Recommended for App Store or iPhone Install
1. Install **XcodeGen** once (`brew install xcodegen`).
2. Inside this folder run: `xcodegen generate`.
3. Open `Brainstorms.xcodeproj` in **Xcode**.
4. Select your Apple Developer / Personal Team under **Signing & Capabilities**.
5. Connect your iPhone and press **Run**, or choose **Product → Archive** to export a signed `.ipa` or publish to TestFlight / App Store.

### Option 2: Free Cloud Build (GitHub Actions)
1. Upload this folder (including `.github/workflows/build-ios.yml`) to a GitHub repository.
2. Open the **Actions** tab and run **Build Brainstorms iOS App**.
3. Download **`brainstorms-ios-ipa`** (`Brainstorms-unsigned.ipa`), then sign/install it with AltStore, Sideloadly, or your Apple Developer account.

## Changing the Website URL
Edit `appURL` inside `Sources/ContentView.swift`.
