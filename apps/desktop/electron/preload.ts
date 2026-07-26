import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  storeGet: (key: string) => ipcRenderer.invoke('store-get', key),
  storeSet: (key: string, value: any) => ipcRenderer.invoke('store-set', key, value),
  storeDelete: (key: string) => ipcRenderer.invoke('store-delete', key),
  selectPhotos: () => ipcRenderer.invoke('dialog-select-photos'),
  selectPsd: () => ipcRenderer.invoke('dialog-select-psd'),
  selectDirectory: () => ipcRenderer.invoke('dialog-select-directory'),
  saveExportFile: (filename: string, dataUrl: string) => ipcRenderer.invoke('save-export-file', filename, dataUrl),
});
