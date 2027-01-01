import fs from 'node:fs';
import { logError, logInfo, logWarn } from '../lib/logger.js';
import { Readable } from 'stream';
import { GithubReleasesResponse } from '@concordia/core/schema/githubReleasesResponseSchema';

declare const __APP_VERSION__: string | undefined;

const VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'v0.0.0';

const updateHandler = async () => {
	if (process.env.DISABLE_AUTO_UPDATE) return;

	logInfo(`[Updater] Detected server version ${VERSION}`);

	if (VERSION === 'v0.0.0') return logWarn('[Updater] Dev mode, ignoring updates');

	// Get latest release version from GitHub
	const data = await fetch('https://api.github.com/repos/reitechorg/Concordia/releases');

	const json = (await data.json()) as GithubReleasesResponse;
	const [newestVersion] = json
		.filter(release => release.tag_name.startsWith('server-'))
		.toSorted((a, b) => a.tag_name.localeCompare(b.tag_name))
		.reverse();

	const version = newestVersion.tag_name.replace('server-v', '');

	if (compareVersions(version, VERSION.replace('v', '')) !== 1) return logInfo('[Updater] Server is up to date!');
	logWarn(`[Updater] Server update found! New version: ${version}, Currently running ${VERSION}`);

	// Update server
	const asset = newestVersion.assets.find(({ name }) => name === 'concordia-server');
	if (!asset) {
		logError('Failed to find server asset');
		return;
	}

	const response = await fetch(asset.browser_download_url);
	if (!response.ok) return logError('Failed downloading update, response not ok');

	const outputPath = `${process.execPath}-new`;

	try {
		const handle = await fs.promises.open(outputPath, 'w');
		try {
			// eslint-disable-next-line @typescript-eslint/ban-ts-comment
			//@ts-ignore
			for await (const chunk of Readable.fromWeb(response.body)) {
				// eslint-disable-next-line @typescript-eslint/no-unsafe-argument
				await handle.writeFile(chunk);
			}
			await handle.chmod(0o755); // rwxr-xr-x
		} finally {
			await handle.close();
		}

		logInfo('[Updater] Update file downloaded');
		await fs.promises.rename(outputPath, process.execPath); // Replaces the old executable
	} catch (e) {
		logError('[Updater] Update failed, keeping current version', e);
		await fs.promises.rm(outputPath, { force: true });
		return;
	}

	process.exit(2); // Exit code 2 - Update
};

export default updateHandler;

function compareVersions(v1: string, v2: string) {
	const a = v1.split('.').map(Number);
	const b = v2.split('.').map(Number);

	for (let i = 0; i < 3; i++) {
		if (a[i] > b[i]) return 1;
		if (a[i] < b[i]) return -1;
	}

	return 0;
}
