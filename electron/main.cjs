const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('node:path');

let mainWindow = null;
let globalKeyboard = null;
let globalKeyboardEnabled = false;

const GLOBAL_KEY_TO_CODE = {
  BACKTICK: 'Backquote',
  SPACE: 'Space',
  BACKSPACE: 'Backspace',
  TAB: 'Tab',
  'CAPS LOCK': 'CapsLock',
  RETURN: 'Enter',
  'LEFT SHIFT': 'ShiftLeft',
  'RIGHT SHIFT': 'ShiftRight',
  MINUS: 'Minus',
  EQUALS: 'Equal',
  'SQUARE BRACKET OPEN': 'BracketLeft',
  'SQUARE BRACKET CLOSE': 'BracketRight',
  BACKSLASH: 'Backslash',
  SEMICOLON: 'Semicolon',
  QUOTE: 'Quote',
  COMMA: 'Comma',
  DOT: 'Period',
  'FORWARD SLASH': 'Slash',
};

const toPhysicalKeyCode = (keyName) => {
  if (!keyName || keyName.startsWith('NUMPAD')) return '';
  if (/^[A-Z]$/.test(keyName)) return `Key${keyName}`;
  if (/^[0-9]$/.test(keyName)) return `Digit${keyName}`;
  return GLOBAL_KEY_TO_CODE[keyName] ?? '';
};

const getKeyServerPath = () => {
  const packagePath = require.resolve('node-global-key-listener/package.json');
  const packageRoot = path.dirname(packagePath);
  const serverPath = path.join(packageRoot, 'bin', 'WinKeyServer.exe');
  return app.isPackaged ? serverPath.replace('app.asar', 'app.asar.unpacked') : serverPath;
};

const sendBackgroundStatus = (payload) => {
  mainWindow?.webContents.send('keymuse:background-status', payload);
};

const startGlobalKeyboard = async () => {
  if (globalKeyboardEnabled) return { enabled: true, available: true };

  try {
    const { GlobalKeyboardListener } = require('node-global-key-listener');
    globalKeyboard = new GlobalKeyboardListener({
      disposeDelay: -1,
      windows: {
        serverPath: getKeyServerPath(),
        onError: (code) => {
          globalKeyboardEnabled = false;
          sendBackgroundStatus({ enabled: false, available: false, error: `全局键盘监听已停止：${code}` });
        },
      },
    });

    await globalKeyboard.addListener((event) => {
      const code = toPhysicalKeyCode(event.name);
      if (!code || (event.state !== 'DOWN' && event.state !== 'UP')) return false;

      mainWindow?.webContents.send('keymuse:global-key-event', { code, state: event.state });
      return false;
    });

    globalKeyboardEnabled = true;
    const status = { enabled: true, available: true };
    sendBackgroundStatus(status);
    return status;
  } catch (error) {
    globalKeyboardEnabled = false;
    globalKeyboard?.kill?.();
    globalKeyboard = null;

    const status = {
      enabled: false,
      available: false,
      error: error instanceof Error ? error.message : '无法启动全局键盘监听。',
    };
    sendBackgroundStatus(status);
    return status;
  }
};

const stopGlobalKeyboard = () => {
  globalKeyboardEnabled = false;
  globalKeyboard?.kill?.();
  globalKeyboard = null;
  const status = { enabled: false, available: true };
  sendBackgroundStatus(status);
  return status;
};

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 1080,
    minHeight: 720,
    title: 'KeyMuse Studio',
    backgroundColor: '#0b0d11',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      backgroundThrottling: false,
    },
  });

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
};

ipcMain.handle('keymuse:set-background-listening', async (_event, enabled) => {
  return enabled ? startGlobalKeyboard() : stopGlobalKeyboard();
});

ipcMain.handle('keymuse:get-background-listening', () => ({
  enabled: globalKeyboardEnabled,
  available: true,
}));

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  stopGlobalKeyboard();
});