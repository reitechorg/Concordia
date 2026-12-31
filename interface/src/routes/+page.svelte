<script lang="ts">
	import { onMount } from 'svelte';
	import { serverList } from '../components/servers-ui/getServers.svelte';
	import { goto } from '$app/navigation';
	import { listIdentities } from '#lib/identityManagement.js';
	import Loading from '../components/core/loading.svelte';
	import { SetExisting, UpdateExisting } from '#lib/capacitor/dataKeeper.ts';
	import { logError } from '#lib/logger.ts';

	onMount(() => {
		if (window.ws !== undefined) return loadFinished();

		if (localStorage.getItem('identities') === null) {
			SetExisting()
				.catch(e => {
					logError('Failed reloading data from store', e);
				})
				.finally(() => {
					return loadFinished();
				});
		} else {
			void UpdateExisting();
			void loadFinished();
		}
	});

	function loadFinished() {
		if (listIdentities().length === 0) return goto('/setup');
		if (serverList.servers.length === 0) return goto('/servers');
		const serverId = serverList.servers[0].id;
		void goto(`/servers/${serverId}`);
	}
</script>

<div class="flex h-screen flex-col items-center justify-center">
	<div class="h-30 w-30">
		<img src="/icon.png" alt="logo" />
	</div>
	<div class="mt-2">
		<Loading />
	</div>
</div>

<style>
</style>
