<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children, open = $bindable(false) }: { children: Snippet; open: boolean } = $props();

	const escKeyHandler = (e: KeyboardEvent) => {
		if (e.key === 'Escape') {
			e.preventDefault();
			open = false;
		}
	};

	const handleBackgroundClick = (e: MouseEvent) => {
		if (e.target === e.currentTarget) {
			open = false;
		}
	};
</script>

<svelte:document onkeydown={escKeyHandler} />

{#if open}
	<div
		onclick={handleBackgroundClick}
		class="bg-opacity-3 fixed top-0 left-0 z-100 flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#00000080]">
		<div class="flex flex-col items-center justify-center rounded-2xl bg-zinc-900 p-4 text-white">
			{@render children()}
		</div>
	</div>
{/if}

<style></style>
