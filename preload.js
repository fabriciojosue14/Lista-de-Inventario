const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  generarReportePDF: function(htmlReporte) {
    return ipcRenderer.invoke('generar-reporte-pdf', htmlReporte);
  }
});