# Brainstorms Education — Standalone MacBook / macOS App (.DMG)

This is a **standalone macOS desktop application** for both **Apple Silicon (M1/M2/M3/M4)** and **Intel** MacBooks — zero browser URL bar or tabs.

## Included Features
- Native macOS menu bar with `Cmd+C/V/R/Q`, `Cmd+[` / `Cmd+]` navigation, and fullscreen toggle
- Real Brainstorms Education Dock icon (1024×1024)
- WhatsApp (`wa.me`), email (`mailto:`), and external links open in your default apps
- Clean offline screen with Retry button
- Generates ready-to-install `.dmg` and `.zip` bundles

## Build Options

### Option 1: Free Cloud Build (GitHub Actions)
1. Upload this folder (including `.github/workflows/build-macos.yml`) to a GitHub repository.
2. Open the **Actions** tab and run **Build Brainstorms MacBook App**.
3. Download **`brainstorms-macos-dmg`**, unzip it, and drag **Brainstorms Education** into **Applications**.

*(If macOS shows an "unidentified developer" prompt on first launch, right-click the app → **Open** → **Open**.)*

### Option 2: Build on Your MacBook
1. Install Node.js 20+.
2. Inside this folder run:
   ```
   npm install
   npm run build
   ```
3. Your `.dmg` installer will appear inside the `dist/` folder.

## Changing the Website URL
Edit `APP_URL` at the top of `main.js`.
