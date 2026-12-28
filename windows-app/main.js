const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

const APP_URL = 'https://ais-pre-z6hz6lmpwgj2y7yixzl3m6-1053810694829.asia-southeast1.run.app';
const APP_HOST = new URL(APP_URL).host;

let mainWindow = null;

const OFFLINE_HTML = `data:text/html;charset=utf-8,${encodeURIComponent(`
<!doctype html>
<html>
<head>
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Brainstorms Education - Offline</title>
  <style>
    body { font-family: Segoe UI, sans-serif; margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #fff7ed; color: #1e293b; text-align: center; padding: 24px; }
    .card { background: #fff; border-radius: 20px; padding: 32px 28px; max-width: 380px; box-shadow: 0 12px 32px rgba(0,0,0,0.08); }
    h2 { margin: 0 0 8px; font-size: 22px; }
    p { margin: 0 0 22px; font-size: 14px; color: #64748b; line-height: 1.5; }
    a { display: inline-block; background: #e87a14; color: #fff; text-decoration: none; font-weight: 700; padding: 12px 28px; border-radius: 12px; font-size: 14px; }
  </style>
</head>
<body>
  <div class="card">
    <h2>No Internet Connection</h2>
    <p>Please check your internet connection and click below to reload Brainstorms Education.</p>
    <a href="${APP_URL}">Try Again</a>
  </div>
</body>
</html>
`)}`;

function isInternalUrl(urlString) {
  try {
    const parsed = new URL(urlString);
    return parsed.host === APP_HOST || parsed.host.endsWith(`.${APP_HOST}`);
  } catch {
    return false;
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 420,
    minHeight: 600,
    title: 'Brainstorms Education',
    icon: path.join(__dirname, 'build', 'icon.png'),
    autoHideMenuBar: true,
    backgroundColor: '#ffffff',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (!isInternalUrl(url)) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (url.startsWith('data:')) return;
    if (!isInternalUrl(url)) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  mainWindow.webContents.on('did-fail-load', (_event, _code, _desc, _url, isMainFrame) => {
    if (isMainFrame) {
      mainWindow.loadURL(OFFLINE_HTML);
    }
  });

  mainWindow.loadURL(APP_URL);
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(createWindow);
  app.on('window-all-closed', () => app.quit());
}
