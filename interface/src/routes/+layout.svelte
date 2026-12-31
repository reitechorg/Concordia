<script lang="ts">
	import { initDeepLinks } from '#lib/deepLink.js';
	import initWebSockets from '#lib/webSockets.js';
	import type { Snippet } from 'svelte';
	import { initServerListStorage } from '../components/servers-ui/getServers.svelte';
	import Toast from '../components/toasts/toast.svelte';
	import { ws } from '#lib/ipc.ts';

	void ws.closeAll();
	initServerListStorage();
	initDeepLinks();
	initWebSockets();

	const { children }: { children: Snippet } = $props();
</script>

<Toast />
{@render children()}
