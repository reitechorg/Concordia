import electronUpdater, { type AppUpdater } from 'electron-updater';
import { ipcMain, type BrowserWindow } from 'electron';
import type { UpdateState } from '@concordia/core/types/UpdateState';
import { logError, logInfo } from '../utils/logger.js';

export function getAutoUpdater(): AppUpdater {
	// Using destructuring to access autoUpdater due to the CommonJS module of 'electron-updater'.
	// It is a workaround for ESM compatibility issues, see https://github.com/electron-userland/electron-builder/issues/7976.
	const { autoUpdater } = electronUpdater;
	return autoUpdater;
}

export const autoUpdater = getAutoUpdater();

const CHECK_INTERVAL = 60 * 60 * 1000; // 1 hour
export let state: UpdateState = { status: 'idle' };

export function initUpdates(win: BrowserWindow) {
	autoUpdater.autoDownload = false; // Download only on click

	const setState = (next: UpdateState) => {
		state = next;
		if (!win.isDestroyed()) win.webContents.send('update:state', state);
	};

	autoUpdater.on('update-available', ({ version }) => {
		if (state.status === 'downloading' || state.status === 'installing') return;
		setState({ status: 'available', version });
	});

	autoUpdater.on('download-progress', ({ percent }) => {
		if (state.status === 'downloading') setState({ ...state, percent });
	});

	autoUpdater.on('update-downloaded', ({ version }) => {
		setState({ status: 'installing', version });
		// Silent install, then reopen the app
		autoUpdater.quitAndInstall(true, true);
	});

	autoUpdater.on('error', error => {
		logError('Update failed', error);
		// Show the button again, so the user can retry
		if (state.status === 'downloading' || state.status === 'installing') {
			setState({ status: 'available', version: state.version, error: error.message });
		}
	});

	ipcMain.handle('update:getState', () => state);
	ipcMain.handle('update:install', async () => {
		if (state.status !== 'available') return;
		setState({ status: 'downloading', version: state.version, percent: 0 });
		// Failures are handled by the 'error' event
		await autoUpdater.downloadUpdate().catch(() => undefined);
	});

	const check = () => {
		if (state.status === 'downloading' || state.status === 'installing') return;
		logInfo('Checking for update...');
		autoUpdater.checkForUpdates().catch(() => undefined);
	};

	check();
	setInterval(check, CHECK_INTERVAL);
}
