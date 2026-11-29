<script lang="ts">
	import {
		emojiFromDecCodepoint,
		getEmojiSvgFromCodepoint,
		hexCodepointFromDec,
		type EmojiMetadata,
	} from '../../lib/emoji';

	type Props = {
		emoji: EmojiMetadata;
		onselect: (emoji: string, close: boolean) => void;
	};

	const { emoji, onselect }: Props = $props();

	const codepoint = $derived(hexCodepointFromDec(emoji.base));
	const svg = $derived(getEmojiSvgFromCodepoint(codepoint));
	const emojiCharacter = $derived(emojiFromDecCodepoint(emoji.base));

	function handleClick(e: MouseEvent) {
		onselect(emojiCharacter, !e.shiftKey);
	}
</script>

<button
	class="flex h-8 w-8 cursor-pointer items-center justify-center rounded p-1 hover:bg-zinc-600"
	onclick={handleClick}>
	{#await svg}
		{emojiCharacter}
	{:then svgcode}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html svgcode}
	{/await}
</button>
