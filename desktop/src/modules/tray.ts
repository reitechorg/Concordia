import type { App, BrowserWindow } from 'electron';
import { Menu, Tray } from 'electron';
import { iconPath } from '../utils/icon.js';
import { autoUpdater, state } from './updater.js';

export function InitTray(win: BrowserWindow, app: App) {
	const tray = new Tray(iconPath, '5b14e13c-25b3-4c06-b315-ce6aca80c78a');
	const contextMenu = Menu.buildFromTemplate([
		{ label: 'Open concordia', type: 'normal', click: () => ShowWindow(win) },
		{
			label: 'Check for update',
			type: 'normal',
			click: () => {
				CheckForUpdate();
			},
		},
		{ type: 'separator' },
		{ label: 'Quit concordia', type: 'normal', click: () => QuitApp(app) },
	]);

	tray.addListener('click', () => ShowWindow(win));

	tray.setContextMenu(contextMenu);
}

function QuitApp(app: App) {
	app.quit();
}

function ShowWindow(win: BrowserWindow) {
	if (win.isMinimized()) win.restore();
	win.show();
	win.focus();
}

function CheckForUpdate() {
	if (state.status === 'downloading' || state.status === 'installing') return;
	void autoUpdater.checkForUpdates();
}
