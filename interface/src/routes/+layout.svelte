<script lang="ts">
	import { initDeepLinks } from '#lib/deepLink.js';
	import initWebSockets from '#lib/webSockets.js';
	import { appLock, initAppLock, unlock } from '#lib/capacitor/biometricPlugin.svelte.ts';
	import { onMount, type Snippet } from 'svelte';
	import { initServerListStorage } from '../components/servers-ui/getServers.svelte';
	import Toast from '../components/toasts/toast.svelte';
	import { ws } from '#lib/ipc.ts';
	import GlobalContextProviders from '../components/GlobalContextProviders.svelte';
	import { initUpdater } from '#lib/updater.svelte.ts';
	// import { drawer } from '../components/store.svelte';

	void ws.closeAll();
	initServerListStorage();
	initDeepLinks();
	initWebSockets();
	void initUpdater();
	onMount(initAppLock);

	const { children }: { children: Snippet } = $props();
</script>

<GlobalContextProviders>
	{#if appLock.started}
		<!-- Stays mounted when locked again, so unsent messages aren't lost -->
		<div class="contents" inert={appLock.locked}>
			<Toast />
			{@render children()}
		</div>
	{/if}

	{#if appLock.locked}
		<div class="fixed inset-0 z-1000 flex flex-col items-center justify-center gap-4 bg-(--background-color)">
			<img src="/icon.png" alt="" class="h-24 w-24" />
			<button class="cursor-pointer rounded bg-(--accent-color) px-4 py-2" onclick={unlock}>Unlock</button>
		</div>
	{/if}
</GlobalContextProviders>
<!-- <div class="absolute bottom-0 flex h-20 w-full bg-red-500 sm:hidden">
	<button class="h-full w-full bg-orange-500" onclick={() => (drawer.open = !drawer.open)}>S/C</button>
	<div class="h-full w-full bg-blue-500"></div>
	<div class="h-full w-full bg-pink-500"></div>
	<div class="h-full w-full bg-purple-500"></div>
	<div class="h-full w-full bg-cyan-500">Settings</div>
</div> -->
