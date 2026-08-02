const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
    getScreenshots: () => ipcRenderer.invoke('get-screenshots'),
    deleteScreenshot: (filePath) => ipcRenderer.invoke('delete-screenshot', filePath),
    openFolder: (filePath) => ipcRenderer.invoke('open-folder', filePath),
    onScreenshotTaken: (callback) => {
        ipcRenderer.on('screenshot-taken', (event, data) => callback(data));
    },
    removeScreenshotTakenListener: () => {
        ipcRenderer.removeAllListeners('screenshot-taken');
    },
    selectFolder: () => ipcRenderer.invoke('select-folder'),
    getSavePath: () => ipcRenderer.invoke('get-save-path')
});
