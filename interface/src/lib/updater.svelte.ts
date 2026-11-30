export const updateInfo = $state({
	isDownloading: false,
	isAvailable: false,
});

export function registerUpdateCheckerEffect() {
	window.update.available(() => {
		updateInfo.isAvailable = true;
	});
}
export function installUpdate(): void {
	window.update.install();
}
