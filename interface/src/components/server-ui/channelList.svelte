<script lang="ts">
	import type { Channel } from '@concordia/core/schema/channelSchema';
	import ChatIcon from '../icons/ChatIcon.svelte';

	let {
		channels,
		selectChannel,
		selectedChannel,
	}: { channels: Channel[]; selectChannel: (id: string) => void; selectedChannel: string } = $props();
</script>

{#each channels as channel (channel.id)}
	<button
		data-id={channel.id}
		onclick={() => selectChannel(channel.id)}
		style={channel.id === selectedChannel ? 'background-color: #FFFFFF33;' : ''}
		class="my-0.5 flex w-full cursor-pointer gap-1 rounded bg-neutral-950 px-2 py-1 text-start text-sm font-light">
		<div class="h-5 w-5">
			<ChatIcon />
		</div>
		<p class="first-letter:uppercase">
			{channel.title}
		</p>
	</button>
{:else}
	<div class="align-center flex h-full w-full flex-col justify-center">
		<h1 class="text-center font-semibold">No channels found</h1>
	</div>
{/each}
