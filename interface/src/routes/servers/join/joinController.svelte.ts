import { goto } from '$app/navigation';
import { getServerStatus } from '#lib/getServerStatus.js';
import type { ServerStatus } from '../../../types/ServerStatus';
import { SvelteURL } from 'svelte/reactivity';

type JoinData = {
	url: string | undefined;
	serverStatus: ServerStatus | undefined;
};

export const joinData = $state<JoinData>({
	url: undefined,
	serverStatus: undefined,
});

export async function openJoinServerPage(url: string) {
	try {
		new SvelteURL(url);
	} catch {
		console.error('Invalid server url');
		return;
	}

	const serverData = await getServerStatus(url);

	if (!serverData) {
		console.error('Server did not return status');
		return;
	}

	joinData.url = url;
	joinData.serverStatus = serverData;

	await goto('/servers/join');
}
