/**
 * 成语抽签器 - Electron 主进程
 * 负责窗口管理、成语数据读取、Windows 本地语音朗读（SAPI）以及文件保存。
 */
const { app, BrowserWindow, ipcMain, Menu, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');

// 单实例锁：避免重复启动多个窗口
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  let mainWindow = null;
  let speakProcess = null;
  let idiomsCache = null;

  function loadIdioms() {
    if (idiomsCache) return idiomsCache;
    try {
      const file = path.join(__dirname, 'data', 'idioms.json');
      idiomsCache = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (e) {
      idiomsCache = [];
      console.error('Failed to load idioms:', e);
    }
    return idiomsCache;
  }

  function createWindow() {
    mainWindow = new BrowserWindow({
      width: 1240,
      height: 840,
      minWidth: 980,
      minHeight: 680,
      title: '成语抽签器',
      icon: path.join(__dirname, '..', 'build', 'icon.ico'),
      backgroundColor: '#f6efe3',
      show: false,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: false,
        spellcheck: false
      }
    });

    mainWindow.loadFile(path.join(__dirname, 'index.html'));
    mainWindow.once('ready-to-show', () => {
      mainWindow.show();
      mainWindow.focus();
    });
    mainWindow.on('closed', () => {
      mainWindow = null;
    });
    // 外部链接用系统浏览器打开
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
      shell.openExternal(url);
      return { action: 'deny' };
    });
  }

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null); // 隐藏默认菜单栏，界面更清爽
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });

  app.on('before-quit', () => {
    if (speakProcess) {
      speakProcess.kill();
      speakProcess = null;
    }
  });

  // ---------- IPC ----------
  ipcMain.handle('get-idioms', () => loadIdioms());

  ipcMain.handle('get-app-info', () => ({
    version: app.getVersion(),
    name: '成语抽签器',
    platform: process.platform
  }));

  // 使用 Windows 内置 System.Speech 朗读中文，完全离线
  ipcMain.handle('speak', async (event, text) => {
    try {
      if (speakProcess) {
        speakProcess.kill();
        speakProcess = null;
      }
      const encoded = Buffer.from(String(text), 'utf8').toString('base64');
      const script = [
        'Add-Type -AssemblyName System.Speech',
        '$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer',
        '$text = [System.Text.Encoding]::UTF8.GetString([System.Convert]::FromBase64String("' + encoded + '"))',
        '$zh = $synth.GetInstalledVoices() | Where-Object { $_.VoiceInfo.Culture.Name -like "zh*" } | Select-Object -First 1',
        'if ($zh) { $synth.SelectVoice($zh.VoiceInfo.Name) }',
        '$synth.Rate = -1',
        '$synth.Speak($text)',
        '$synth.Dispose()'
      ].join('\n');
      speakProcess = execFile(
        'powershell.exe',
        ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-Command', script],
        { windowsHide: true },
        (err) => {
          speakProcess = null;
          if (err) console.error('TTS error:', err.message);
        }
      );
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('stop-speak', () => {
    if (speakProcess) {
      speakProcess.kill();
      speakProcess = null;
    }
    return { ok: true };
  });

  ipcMain.handle('save-file', async (event, defaultName, content) => {
    if (!mainWindow) return { ok: false };
    const result = await dialog.showSaveDialog(mainWindow, {
      title: '保存文件',
      defaultPath: defaultName,
      filters: [{ name: '文本文件', extensions: ['txt', 'json'] }]
    });
    if (!result.canceled && result.filePath) {
      try {
        fs.writeFileSync(result.filePath, content, 'utf8');
        return { ok: true, filePath: result.filePath };
      } catch (e) {
        return { ok: false, error: e.message };
      }
    }
    return { ok: false };
  });
}
