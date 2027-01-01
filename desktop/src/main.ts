import { app, BrowserWindow, net, protocol, shell } from 'electron';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDev } from './utils/is-dev.js';
import url from 'node:url';
import fs from 'node:fs';
import { RegisterIPC } from './modules/ipc/ipc.js';
import { logWarn } from './utils/logger.js';
import OpenDeeplink from './modules/ipc/deeplink/open.js';
import { initUpdates } from './modules/updater.js';
import { InitTray } from './modules/tray.js';
import { InitNotifications } from './modules/notifications.js';

function spaPathToFilePath(path: string): string {
	if (path === '' || path === '/') {
		path = '/index.html';
	}

	return join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'build', path);
}
let win: BrowserWindow | null;
let isQuitting = false;
const appLock = app.requestSingleInstanceLock();

if (!appLock) {
	app.quit(); // Second instance,kill itself
} else {
	app.setAsDefaultProtocolClient('concordia');

	protocol.registerSchemesAsPrivileged([
		{
			scheme: 'app',
			privileges: {
				standard: true,
				bypassCSP: true,
				secure: true,
				supportFetchAPI: true,
				stream: true,
			},
		},
	]);

	app.on('ready', () => {
		protocol.handle('app', request => {
			const protocolPrefix = 'app://concordia.app';

			if (!request.url.startsWith(protocolPrefix)) {
				return net.fetch(url.pathToFileURL(spaPathToFilePath('index.html')).toString());
			}

			const requestedUrl = request.url.slice(protocolPrefix.length);
			let filePath = spaPathToFilePath(requestedUrl);
			if (!fs.existsSync(filePath)) {
				filePath = spaPathToFilePath('/');
			}

			const fileUrl = url.pathToFileURL(filePath).toString();

			return net.fetch(fileUrl);
		});

		win = createWindow();

		initUpdates(win);
		InitTray(win, app);
		InitNotifications(win);
	});

	app.on('second-instance', (event, commandLine, _workingDirectory) => {
		const deepLink = commandLine.find(arg => arg.startsWith('concordia://'));

		if (deepLink !== undefined && win !== null) OpenDeeplink(deepLink, win);

		if (win) {
			if (win.isMinimized()) {
				win.restore();
			}

			app.focus();
		}
	});

	// Fires before windows are closed, lets the close handler tell a real quit from a window close
	app.on('before-quit', () => {
		isQuitting = true;
	});

	app.on('window-all-closed', () => {
		if (process.platform !== 'darwin') {
			app.quit();
		}
	});
}

const createWindow = () => {
	const win = new BrowserWindow({
		width: 800,
		height: 600,
		minHeight: 300,
		minWidth: 600,
		webPreferences: {
			nodeIntegration: true,
			preload: join(dirname(fileURLToPath(import.meta.url)), 'preload.js'),
		},
	});

	win.autoHideMenuBar = false;
	win.menuBarVisible = false;

	if (isDev) {
		void win.loadURL('http://localhost:1420');
		logWarn('Running in development mode');
	} else {
		void win.loadURL('app://concordia.app/');
	}

	RegisterIPC(win);

	win.on('close', event => {
		if (isQuitting) return;

		event.preventDefault(); // prevent from closing the window

		win.hide();
	});

	win.webContents.setWindowOpenHandler(({ url }) => {
		// Open the URL in the user's default browser
		void shell.openExternal(url);
		// Prevent Electron from opening a new internal window
		return { action: 'deny' };
	});

	return win;
};
