# Brainstorms Education — Standalone Windows App (.EXE)

This is a **standalone Windows desktop application** (no Chrome/Edge URL bar, no browser tabs).

## Included Features
- Dedicated fullscreen/resizable desktop window with your Brainstorms icon
- Hidden menu bar (`Alt` toggles if needed)
- Single-instance launch (prevents duplicate windows)
- WhatsApp (`wa.me`), email (`mailto:`), and external links open in your default apps
- Clean offline screen with Retry button
- Builds both an installer (`Brainstorms Education Setup 1.0.0.exe`) and a portable `.exe`

## Build Options

### Option 1: Free Cloud Build (GitHub Actions)
1. Upload this folder (including `.github/workflows/build-windows.yml`) to a GitHub repository.
2. Open the **Actions** tab and run **Build Brainstorms Windows EXE**.
3. Download **`brainstorms-windows-exe`** after ~2 minutes and run the `.exe` installer on Windows 10/11.

### Option 2: Build on Your Windows PC
1. Install Node.js 20+.
2. Inside this folder run:
   ```
   npm install
   npm run build
   ```
3. Your `.exe` installer will appear inside the `dist/` folder.

## Changing the Website URL
Edit `APP_URL` at the top of `main.js`.
