import { Menu, shell, dialog, app } from 'electron';
import { state } from './state';
import { isDev } from './constants';

const ZOOM_FACTORS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5];

function applyZoom(factor: number): void {
  const webContents = state.mainWindow?.webContents;
  if (!webContents) return;
  webContents.setZoomFactor(factor);
  webContents.send('zoom:changed', Math.round(factor * 100));
}

function zoomIn(): void {
  const webContents = state.mainWindow?.webContents;
  if (!webContents) return;
  const current = Math.round(webContents.getZoomFactor() * 100) / 100;
  applyZoom(ZOOM_FACTORS.find(f => f > current) ?? ZOOM_FACTORS[ZOOM_FACTORS.length - 1]);
}

function zoomOut(): void {
  const webContents = state.mainWindow?.webContents;
  if (!webContents) return;
  const current = Math.round(webContents.getZoomFactor() * 100) / 100;
  applyZoom([...ZOOM_FACTORS].reverse().find(f => f < current) ?? ZOOM_FACTORS[0]);
}

export function createAppMenu(): void {
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: 'File',
      submenu: [
        {
          label: 'New Request',
          accelerator: 'CmdOrCtrl+T',
          click: () => {
            state.mainWindow?.webContents.send('new-request');
          },
        },
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { label: 'Reset Zoom', accelerator: 'CmdOrCtrl+0', click: () => applyZoom(1) },
        { label: 'Zoom In', accelerator: 'CmdOrCtrl+=', click: zoomIn },
        { label: 'Zoom Out', accelerator: 'CmdOrCtrl+-', click: zoomOut },
        { type: 'separator' },
        { role: 'togglefullscreen' },
        { type: 'separator' },
        {
          label: 'Open in Browser',
          toolTip: 'Opens the app in your default browser',
          click: async () => {
            await shell.openExternal(isDev ? 'http://localhost:5173' : 'http://localhost:4747');
          },
        },
      ],
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'GitHub Repository',
          click: async () => {
            await shell.openExternal('https://github.com/t3rr11/Requesto');
          },
        },
        {
          label: 'Report Issue',
          click: async () => {
            await shell.openExternal('https://github.com/t3rr11/Requesto/issues');
          },
        },
        { type: 'separator' },
        {
          label: 'About Requesto',
          click: () => {
            const version = app.getVersion();
            void dialog.showMessageBox(state.mainWindow!, {
              type: 'info',
              title: 'About Requesto',
              message: `Requesto v${version}`,
              detail: `A lightweight, self-hosted API client\n\nElectron: ${process.versions.electron}\nChrome: ${process.versions.chrome}\nNode: ${process.versions.node}`,
              buttons: ['OK'],
            });
          },
        },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}
