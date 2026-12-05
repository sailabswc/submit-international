const { app, BrowserWindow, ipcMain, shell } = require('electron');
const { spawn, execFile } = require('node:child_process');
const { promisify } = require('node:util');
const path = require('node:path');

const execFileAsync = promisify(execFile);
const MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:1.5b';
const API_HOST = '127.0.0.1';
const API_PORT = 5000;
const API_URL = `http://${API_HOST}:${API_PORT}`;
let win;
let pullProcess;
let backendProcess;
let backendStarting;

function createWindow() {
  win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1050,
    minHeight: 700,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(__dirname, 'setup.html'));
}

async function ollamaStatus() {
  try {
    const response = await fetch('http://127.0.0.1:11434/api/tags', {
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return { installed: true, running: false, models: [], model: MODEL };
    const payload = await response.json();
    const models = (payload.models || []).map((item) => item.name);
    return {
      installed: true,
      running: true,
      models,
      modelReady: models.some((name) => name === MODEL || name.startsWith(`${MODEL}:`)),
      model: MODEL,
    };
  } catch {
    try {
      const { stdout } = await execFileAsync('where.exe', ['ollama'], { windowsHide: true });
      return { installed: Boolean(stdout.trim()), running: false, models: [], model: MODEL };
    } catch {
      return { installed: false, running: false, models: [], model: MODEL };
    }
  }
}

function backendEntry() {
  return path.join(app.getAppPath(), 'submit-international-backend', 'src', 'server.js');
}

async function waitForBackend(timeoutMs = 20000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (backendProcess && backendProcess.exitCode !== null) {
      throw new Error(`The local application service stopped (exit code ${backendProcess.exitCode}).`);
    }
    try {
      const response = await fetch(`${API_URL}/health`, { signal: AbortSignal.timeout(1200) });
      if (response.ok) return;
    } catch {
      // The server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 350));
  }
  throw new Error('The local application service did not become ready within 20 seconds.');
}

async function startBackend() {
  if (backendStarting) return backendStarting;
  backendStarting = (async () => {
    if (backendProcess) {
      try {
        const response = await fetch(`${API_URL}/health`, { signal: AbortSignal.timeout(1000) });
        if (response.ok) return { url: API_URL };
      } catch {
        backendProcess = null;
      }
    }

    const entry = backendEntry();
    const fs = require('node:fs');
    if (!fs.existsSync(entry)) {
      throw new Error(`Backend entry point was not packaged correctly: ${entry}`);
    }

    backendProcess = spawn(process.execPath, [entry], {
      cwd: path.dirname(path.dirname(entry)),
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        ELECTRON_RUN_AS_NODE: '1',
        HOST: API_HOST,
        PORT: String(API_PORT),
        NODE_ENV: app.isPackaged ? 'production' : 'development',
        DEMO_MODE: 'true',
      },
    });
    backendProcess.stdout.on('data', (chunk) => console.log('[SubMIT API]', chunk.toString().trim()));
    backendProcess.stderr.on('data', (chunk) => console.error('[SubMIT API]', chunk.toString().trim()));
    backendProcess.on('error', (error) => console.error('[SubMIT API] Failed to start:', error));
    backendProcess.on('exit', (code) => {
      console.log('[SubMIT API] exited with code', code);
      backendProcess = null;
    });

    await waitForBackend();
    return { url: API_URL };
  })();

  try {
    return await backendStarting;
  } finally {
    backendStarting = null;
  }
}

ipcMain.handle('setup:status', ollamaStatus);
ipcMain.handle('setup:open-installer', async () => {
  await shell.openExternal('https://ollama.com/download/windows');
  return { opened: true };
});
ipcMain.handle('setup:pull-model', async () => {
  if (pullProcess) throw new Error('A model download is already running.');
  const status = await ollamaStatus();
  if (!status.running) throw new Error('Ollama is not running. Install or start Ollama, then retry.');

  return new Promise((resolve, reject) => {
    pullProcess = spawn('ollama', ['pull', MODEL], { windowsHide: true, shell: false });
    let output = '';
    pullProcess.stdout.on('data', (chunk) => {
      const text = chunk.toString();
      output = (output + text).slice(-12000);
      if (win && !win.isDestroyed()) win.webContents.send('setup:pull-progress', text);
    });
    pullProcess.stderr.on('data', (chunk) => {
      const text = chunk.toString();
      output = (output + text).slice(-12000);
      if (win && !win.isDestroyed()) win.webContents.send('setup:pull-progress', text);
    });
    pullProcess.once('error', (error) => {
      pullProcess = null;
      reject(new Error(`Could not run the Ollama command. Confirm Ollama is installed and available in PATH. ${error.message}`));
    });
    pullProcess.once('close', (code) => {
      pullProcess = null;
      if (code === 0) resolve({ success: true, model: MODEL });
      else reject(new Error(`Ollama model download failed or was cancelled. ${output.slice(-1000)}`));
    });
  });
});
ipcMain.handle('setup:cancel-pull', async () => {
  if (pullProcess) pullProcess.kill();
  return { cancelled: true };
});
ipcMain.handle('setup:launch-app', startBackend);

async function stopBackend() {
  if (!backendProcess) return;
  const child = backendProcess;
  backendProcess = null;
  if (process.platform === 'win32') {
    try {
      await execFileAsync('taskkill', ['/pid', String(child.pid), '/t', '/f'], { windowsHide: true });
    } catch {
      child.kill();
    }
  } else {
    child.kill('SIGTERM');
  }
}

app.whenReady().then(createWindow);
app.on('before-quit', () => {
  if (pullProcess) pullProcess.kill();
  void stopBackend();
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
