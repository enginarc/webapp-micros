const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('microscopeAPI', {
    // Frontend calls this -> Backend runs 'fs.writeFile'
    sendCommand: (cmd) => ipcRenderer.invoke('send-command', cmd),
    saveImage: (dataUrl, filename) => ipcRenderer.invoke('save-image', { dataUrl, filename }),
    saveMetadata: (filename, jsonData) => ipcRenderer.invoke('save-metadata', { filename, jsonData })
});