<script lang="ts">
	import { onMount } from 'svelte';
	import MessageList from './messageList.svelte';
	import type { Message } from '@concordia/core/schema/messageSchema';
	const { messages }: { messages: Message[] } = $props();
	import ContextMenu from './chatContextMenu.svelte';

	let messageContainer: HTMLDivElement | null = null;

	onMount(() => {
		setTimeout(() => {
			if (messageContainer && messages.length > 0) {
				messageContainer.scrollTo(0, messageContainer.scrollHeight);
			}
		}, 100);
	});

	$effect(() => {
		if (messageContainer && messages.length > 0) {
			messageContainer.scrollTo(0, messageContainer.scrollHeight);
		}
	});

	// svelte-ignore non_reactive_update
	let contextMenu: ContextMenu;
</script>

<div class="flex h-full max-h-screen w-full flex-col justify-end overflow-auto" oncontextmenu={contextMenu.openContextMenu}>
	<ContextMenu bind:this={contextMenu} />
	{#if messages.length === 0}
		<div class="flex h-full w-full flex-col items-center justify-center">
			<p class="text-center text-lg text-white">Empty channel</p>
			<p class="text-neutral-400">Be the first one to send a message!</p>
		</div>
	{/if}
	<div class="overflow-y-auto pb-2" bind:this={messageContainer}>
		<MessageList {messages} />
	</div>
</div>
