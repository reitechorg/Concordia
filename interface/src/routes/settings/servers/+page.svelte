<script lang="ts">
	import { serverList } from '../../../components/servers-ui/getServers.svelte';
	import ServerCard from '../../../components/settings/ServerCard.svelte';
	import { getContext } from 'svelte';

	const settings: { title: string; description: string } = getContext('settings');

	settings.title = 'Manage servers';
	settings.description = 'You can manage your server list here';
</script>

<div class="flex flex-wrap gap-1.5">
	{#each serverList.servers as server (server.id)}
		<ServerCard {server} />
	{/each}
</div>
