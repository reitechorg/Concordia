<script lang="ts">
	import apiRequest from '#lib/apiRequest.ts';
	import { HttpMethod } from '@concordia/core/schema/httpMethodSchema';
	import ToggleInput from '../../inputs/ToggleInput.svelte';
	import { activeServer, pushErrorToast, pushInfoToast } from '../../store.svelte';
	import { serverList } from '../../servers-ui/getServers.svelte';
	import StringInput from '../../inputs/StringInput.svelte';
	import type { ServerConfig } from '@concordia/core/schema/serverConfigSchema';
	import { onDestroy } from 'svelte';

	let config = $state({
		open: false,
		logEvents: false,
		name: '',
		description: '',
		url: '',
	});

	const loadConfig = async () => {
		const data = await apiRequest<ServerConfig>(
			HttpMethod.GET,
			`${activeServer.serverURL}/config`,
			null,
			serverList.servers.find(s => s.id === activeServer.serverId)!.token,
		);

		if (typeof data === 'boolean') return pushErrorToast('API request failed', 'Failed to load config from server');

		config = data;

		loaded = true;
	};

	void loadConfig();

	let loaded = $state(false);

	onDestroy(async () => {
		const result = await apiRequest(
			HttpMethod.POST,
			`${activeServer.serverURL}/config`,
			config,
			serverList.servers.find(s => s.id === activeServer.serverId)!.token,
		);

		if (result !== false) return;
		pushErrorToast('Settings save failed', 'Settings failed to save');
	});
</script>

<StringInput bind:value={config.name} title="Server name" {loaded} />
<StringInput bind:value={config.description} title="Server description" loaded={true} />

<div class="md:col-span-2">
	<ToggleInput
		title="Permit join"
		description="Disabling this blocks anyone who's not logged in from accessing the server"
		checked={config.open}
		{loaded}
		onclick={() => {
			config.open = !config.open;
		}} />
</div>
