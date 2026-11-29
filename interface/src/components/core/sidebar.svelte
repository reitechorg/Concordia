<script lang="ts">
	import Settings from '../settings/settings.svelte';
	import AddServer from '../guilds/add/addServer.svelte';
	import { serverList } from '../guilds/getServers.svelte';
	import ServerWidget from '../guilds/ServerWidget.svelte';
	import UpdateIndicator from '../update/UpdateIndicator.svelte';
</script>

<div class="flex min-w-13 flex-col gap-2 overflow-hidden rounded rounded-l-lg bg-zinc-950 p-2">
	{#each serverList.servers as server}
		<ServerWidget {server} />
	{/each}
	<UpdateIndicator />
	<AddServer />
	<Settings />
</div>
