const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('submitSetup', {
  status: () => ipcRenderer.invoke('setup:status'),
  openInstaller: () => ipcRenderer.invoke('setup:open-installer'),
  pullModel: () => ipcRenderer.invoke('setup:pull-model'),
  cancelPull: () => ipcRenderer.invoke('setup:cancel-pull'),
  onPullProgress: (callback) => {
    const listener = (_event, text) => callback(text);
    ipcRenderer.on('setup:pull-progress', listener);
    return () => ipcRenderer.removeListener('setup:pull-progress', listener);
  }
});
