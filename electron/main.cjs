const { app, BrowserWindow, ipcMain, shell } = require('electron');
const { spawn, execFile } = require('node:child_process');
const { promisify } = require('node:util');
const path = require('node:path');
const execFileAsync = promisify(execFile);
const MODEL = 'qwen2.5:1.5b';
let win;
let pullProcess;

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 920, minWidth: 1050, minHeight: 700,
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  const index = path.join(__dirname, '..', 'submit-international-frontend', 'dist', 'index.html');
  win.loadFile(index);
}
async function ollamaStatus() {
  try {
    const r = await fetch('http://127.0.0.1:11434/api/tags', { signal: AbortSignal.timeout(2500) });
    if (!r.ok) return { installed: true, running: false, models: [] };
    const j = await r.json();
    const models = (j.models || []).map(x => x.name);
    return { installed: true, running: true, models, modelReady: models.some(x => x === MODEL || x.startsWith(MODEL + ':')), model: MODEL };
  } catch {
    try {
      const { stdout } = await execFileAsync('where.exe', ['ollama'], { windowsHide: true });
      return { installed: !!stdout.trim(), running: false, models: [], model: MODEL };
    } catch { return { installed: false, running: false, models: [], model: MODEL }; }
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
    pullProcess.stdout.on('data', chunk => {
      output += chunk.toString();
      if (output.length > 12000) output = output.slice(-12000);
      if (win && !win.isDestroyed()) win.webContents.send('setup:pull-progress', chunk.toString());
    });
    pullProcess.stderr.on('data', chunk => {
      const text = chunk.toString();
      if (win && !win.isDestroyed()) win.webContents.send('setup:pull-progress', text);
    });
    pullProcess.on('error', err => { pullProcess = null; reject(err); });
    pullProcess.on('close', code => {
      pullProcess = null;
      if (code === 0) resolve({ success: true, model: MODEL });
      else reject(new Error('Ollama model download failed or was cancelled. ' + output.slice(-1000)));
    });
  });
});
ipcMain.handle('setup:cancel-pull', async () => {
  if (pullProcess) { pullProcess.kill(); pullProcess = null; }
  return { cancelled: true };
});
app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
