<script lang="ts">
	import { initDeepLinks } from '$lib/deepLink';
	import { registerUpdateCheckerEffect } from '$lib/updater.svelte';
	import initWebSockets from '$lib/webSockets';
	import { initServerListStorage } from '../components/guilds/getServers.svelte';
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
