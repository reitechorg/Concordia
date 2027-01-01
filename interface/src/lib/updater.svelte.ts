import type { UpdateState } from '@concordia/core/types/UpdateState';

export const update = $state<{ current: UpdateState }>({ current: { status: 'idle' } });

export async function initUpdater() {
	if (!window.update) return; // Not available on Android
	window.update.onState(state => (update.current = state));
	// Catches updates found before the page loaded
	update.current = await window.update.getState();
}

export const installUpdate = () => window.update.install();
