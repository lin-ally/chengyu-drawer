/** 预加载脚本：安全地向渲染进程暴露有限的原生能力 */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  getIdioms: () => ipcRenderer.invoke('get-idioms'),
  getAppInfo: () => ipcRenderer.invoke('get-app-info'),
  speak: (text) => ipcRenderer.invoke('speak', text),
  stopSpeak: () => ipcRenderer.invoke('stop-speak'),
  saveFile: (defaultName, content) => ipcRenderer.invoke('save-file', defaultName, content),
  platform: process.platform
});
