<script lang="ts">
	type Props = {
		title: string;
		description?: string;
		value: string;
		loaded?: boolean;
	};

	let { title, description, value = $bindable(''), loaded = true }: Props = $props();
</script>

{#if !loaded}
	<div
		style="--fa-fade-opacity: 0.7; --fa-animation-duration: 2s;"
		class="fa-fade flex h-25 w-full items-center justify-between gap-3
	rounded p-3 text-left transition-all duration-100">
		<div class="flex w-full flex-col gap-1">
			<div class="h-5 w-40 bg-zinc-800"></div>
			{#if description}
				<div class="h-5 w-70 bg-zinc-800 text-sm text-neutral-400"></div>
			{/if}
			<div class="h-8 w-full rounded bg-zinc-800"></div>
		</div>
	</div>
{:else}
	<div class="flex w-full cursor-pointer items-center justify-between gap-3 rounded p-3 text-left">
		<div class="flex w-full flex-col gap-1">
			<h1 class="font-semibold">{title}</h1>
			{#if description}
				<p class="text-sm text-neutral-400">{description}</p>
			{/if}
			<input type="text" class="h-8 w-full rounded bg-zinc-900 px-1" bind:value />
		</div>
	</div>
{/if}
