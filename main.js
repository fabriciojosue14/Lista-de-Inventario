const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

app.disableHardwareAcceleration();
app.commandLine.appendSwitch('disable-gpu');
app.commandLine.appendSwitch('disable-software-rasterizer');
app.setPath('userData', path.join(__dirname, 'userData'));

function createWindow() {
  const win = new BrowserWindow({
    width: 900,
    height: 650,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.loadFile('index.html');
}

ipcMain.handle('generar-reporte-pdf', async (event, htmlReporte) => {
  const ventanaPDF = new BrowserWindow({
    show: false,
    webPreferences: {
      offscreen: true
    }
  });

  await ventanaPDF.loadURL(
    'data:text/html;charset=utf-8,' + encodeURIComponent(htmlReporte)
  );

  const pdf = await ventanaPDF.webContents.printToPDF({
    printBackground: true,
    pageSize: 'A4'
  });

  const resultado = await dialog.showSaveDialog({
    title: 'Guardar reporte PDF',
    defaultPath: 'reporte-estudiantes.pdf',
    filters: [
      { name: 'PDF', extensions: ['pdf'] }
    ]
  });

  if (!resultado.canceled && resultado.filePath) {
    fs.writeFileSync(resultado.filePath, pdf);
  }

  ventanaPDF.close();

  return resultado.canceled ? null : resultado.filePath;
});

app.whenReady().then(createWindow);