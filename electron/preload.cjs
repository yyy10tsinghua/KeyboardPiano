const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('keyMuse', {
  platform: process.platform,
});