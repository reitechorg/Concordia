import { autoUpdater } from '../../../modules/updater.js';

export function InstallUpdate() {
	autoUpdater.quitAndInstall();
}
