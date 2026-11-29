<script lang="ts">
	import type { Message as MessageType } from '@concordia/core/schema/messageSchema';
	import Message from './message.svelte';

	type Props = {
		messages: MessageType[];
	};
	const { messages }: Props = $props();
</script>

{#each messages as message, index (message.id)}
	<Message
		{message}
		hideAuthor={!(index === 0 || message.authorId !== messages[index - 1]?.authorId)} />
{/each}
