const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('keyMuse', {
  platform: process.platform,
  getBackgroundListening: () => ipcRenderer.invoke('keymuse:get-background-listening'),
  setBackgroundListening: (enabled) => ipcRenderer.invoke('keymuse:set-background-listening', Boolean(enabled)),
  onBackgroundStatus: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on('keymuse:background-status', listener);
    return () => ipcRenderer.removeListener('keymuse:background-status', listener);
  },
  onGlobalKeyEvent: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on('keymuse:global-key-event', listener);
    return () => ipcRenderer.removeListener('keymuse:global-key-event', listener);
  },
});