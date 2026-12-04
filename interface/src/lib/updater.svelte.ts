import { update } from './ipc';

export const updateInfo = $state({
	isDownloading: false,
	isAvailable: false,
});

export function registerUpdateCheckerEffect() {
	update.available(() => {
		updateInfo.isAvailable = true;
	});
}
export function installUpdate(): void {
	update.install();
}
