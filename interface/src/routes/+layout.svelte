<script lang="ts">
	import { initDeepLinks } from '#lib/deepLink.js';
	import { registerUpdateCheckerEffect } from '#lib/updater.svelte.js';
	import initWebSockets from '#lib/webSockets.js';
	import { initServerListStorage } from '../components/servers/getServers.svelte';
	import Toast from '../components/toasts/toast.svelte';

	const unlisten = async () => {
		window.ws.closeAll();
	};

	unlisten();
	initServerListStorage();
	initDeepLinks();
	initWebSockets();
	registerUpdateCheckerEffect();

	const { children } = $props();
</script>

<Toast />
{@render children()}
