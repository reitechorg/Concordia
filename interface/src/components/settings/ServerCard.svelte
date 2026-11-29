<script lang="ts">
	import logoutFromServer from '#lib/logoutFromServer.js';
	import type { Server } from '@concordia/core/schema/serverSchema';

	type Props = {
		server: Server;
	};

	const { server }: Props = $props();
</script>

<div class="flex w-38 flex-col items-center justify-between rounded-lg bg-zinc-900 p-1.5 px-3">
	{#if server.iconUrl}
		<img
			src={server.iconUrl}
			alt="Server Icon"
			class="mb-2 h-20 w-20 rounded-lg object-cover" />
	{:else}
		<div
			class="mb-2 flex h-20 w-20 items-center justify-center rounded-lg bg-teal-500 font-bold text-white">
			<p class="text-center text-2xl">
				{server.name[0] ?? ''}{server.name[1]?.toLowerCase() ?? ''}
			</p>
		</div>
	{/if}
	<h1 class="font-bold">{server.name}</h1>
	<h2>{server.username}</h2>

	<div class="mt-2 flex w-full">
		<button
			onclick={() => logoutFromServer(server)}
			class="mx-1 w-full cursor-pointer rounded-lg bg-(--background-color) px-2 py-1 hover:bg-red-500">
			Remove
		</button>
	</div>
</div>

<style>
</style>
