import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import * as path from 'path';
import Store from 'electron-store';

const store = new Store();
const isDev = process.env.NODE_ENV === 'development';

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: true,
      contextIsolation: true,
    },
  });

  if (isDev) {
    win.loadURL('http://localhost:5173');
    win.webContents.openDevTools();
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  // IPC Handlers for Auth token persistence
  ipcMain.handle('store-get', (event, key) => {
    if (typeof key !== 'string') throw new Error('Invalid key type');
    return store.get(key);
  });
  
  ipcMain.handle('store-set', (event, key, value) => {
    if (typeof key !== 'string') throw new Error('Invalid key type');
    store.set(key, value);
    return true;
  });

  ipcMain.handle('store-delete', (event, key) => {
    if (typeof key !== 'string') throw new Error('Invalid key type');
    store.delete(key);
    return true;
  });

  ipcMain.handle('dialog-select-photos', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'webp', 'tiff', 'raw'] }]
    });
    if (canceled) {
      return [];
    }
    return filePaths;
  });

  ipcMain.handle('dialog-select-psd', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'Photoshop Templates', extensions: ['psd', 'psb'] }]
    });
    if (canceled) {
      return [];
    }
    return filePaths;
  });

  ipcMain.handle('dialog-select-directory', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      properties: ['openDirectory']
    });
    if (canceled) {
      return null;
    }
    return filePaths[0];
  });

  ipcMain.handle('save-export-file', async (event, filename, dataUrl) => {
    try {
      const fs = require('fs');
      const base64Data = dataUrl.replace(/^data:image\/\w+;base64,/, "");
      const buffer = Buffer.from(base64Data, 'base64');
      fs.writeFileSync(filename, buffer);
      return true;
    } catch (e: any) {
      console.error(e);
      throw new Error('Failed to save export file');
    }
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
