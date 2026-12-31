import type { App, BrowserWindow } from 'electron';
import { Menu, Tray } from 'electron';

export function InitTray(win: BrowserWindow, app: App) {
	const tray = new Tray('build/icon.png', '5b14e13c-25b3-4c06-b315-ce6aca80c78a');
	const contextMenu = Menu.buildFromTemplate([
		{ label: 'Open concordia', type: 'normal', click: () => ShowWindow(win) },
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
