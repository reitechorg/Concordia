import { Capacitor, registerPlugin } from '@capacitor/core';

interface BiometricPlugin {
	status(): Promise<{ supported: boolean; enabled: boolean }>;
	unlock(): Promise<void>;
	setEnabled(options: { enabled: boolean }): Promise<void>;
}

const biometric = registerPlugin<BiometricPlugin>('biometric');
const isAndroid = Capacitor.getPlatform() === 'android';
const GRACE_MS = 30_000;

export const appLock = $state({
	supported: false,
	enabled: false,
	locked: isAndroid, // locked until we know otherwise
	started: !isAndroid, // has been unlocked at least once
});

let busy = false;
let hiddenAt: number | null = null;

async function authenticate(action: () => Promise<void>) {
	if (busy) return false;
	busy = true;
	try {
		await action();
		return true;
	} catch {
		return false; // cancelled or failed
	} finally {
		busy = false;
		hiddenAt = null;
	}
}

export async function unlock() {
	const ok = await authenticate(async () => {
		const status = await biometric.status();
		appLock.supported = status.supported;
		appLock.enabled = status.enabled;
		if (status.enabled) await biometric.unlock();
	});
	if (ok) {
		appLock.locked = false;
		appLock.started = true;
	}
}

export async function setLockEnabled(enabled: boolean) {
	if (await authenticate(() => biometric.setEnabled({ enabled }))) appLock.enabled = enabled;
}

export function initAppLock() {
	if (!isAndroid) return;
	void unlock();

	const onVisibility = () => {
		if (busy) return; // the PIN screen also hides the app
		if (document.hidden) {
			hiddenAt = Date.now();
		} else if (appLock.enabled && hiddenAt !== null && Date.now() - hiddenAt > GRACE_MS) {
			appLock.locked = true;
			void unlock();
		}
	};

	document.addEventListener('visibilitychange', onVisibility);
	return () => document.removeEventListener('visibilitychange', onVisibility);
}
