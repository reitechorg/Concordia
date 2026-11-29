import { autoUpdater } from '../../../modules/updater.js';

export async function InstallUpdate() {
	autoUpdater.quitAndInstall();
}
