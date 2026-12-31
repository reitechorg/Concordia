<script lang="ts">
	import Settings from '../settings/settings.svelte';
	import AddServer from '../servers-ui/add/addServer.svelte';
	import { serverList } from '../servers-ui/getServers.svelte';
	import ServerWidget from '../servers-ui/ServerWidget.svelte';
	import UpdateIndicator from '../update/UpdateIndicator.svelte';
</script>

<div class="ashrink-0 flex w-14 flex-col gap-2 overflow-hidden rounded rounded-l-lg bg-zinc-950 p-2">
	{#each serverList.servers as server (server.id)}
		<ServerWidget {server} />
	{/each}
	<UpdateIndicator />
	<AddServer />
	<Settings />
</div>
