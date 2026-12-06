const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('towerDB', {
    getLookupTables: () => ipcRenderer.invoke('db:get-lookups'),
    saveExport: (rawJsonStr) => ipcRenderer.invoke('db:save-export', rawJsonStr),
    loadLastExport: () => ipcRenderer.invoke('db:load-last-export'),
    loadSdkProfile: () => ipcRenderer.invoke('db:load-sdk-profile'),
    clearLastExport: () => ipcRenderer.invoke('db:clear-last-export'),
    decodeSdk: (rawJsonStr) => ipcRenderer.invoke('db:decode-sdk', rawJsonStr)
});
