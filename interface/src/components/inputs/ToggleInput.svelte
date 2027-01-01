<script lang="ts">
	type Props = {
		checked: boolean;
		title: string;
		description: string;
		onclick: () => void;
		loaded?: boolean;
	};

	const { checked, title, description, onclick, loaded = true }: Props = $props();
</script>

{#if !loaded}
	<div
		style="--fa-fade-opacity: 0.7; --fa-animation-duration: 2s;"
		class="fa-fade flex h-17 w-full items-center justify-between gap-3
	rounded p-3 text-left transition-all duration-100">
		<div class="flex flex-col gap-1">
			<div class="h-4 w-60 bg-zinc-800"></div>
			<div class="h-4 w-100 bg-zinc-800 text-sm text-neutral-400"></div>
		</div>
		<div class="flex h-6 w-11 shrink-0 rounded-full bg-zinc-700 p-1 transition-all duration-200">
			<div class="h-4 w-4 rounded-full bg-white"></div>
		</div>
	</div>
{:else}
	<button
		role="switch"
		aria-checked={checked}
		class="flex w-full cursor-pointer items-center justify-between gap-3 rounded p-3 text-left"
		{onclick}>
		<div>
			<h1 class="font-semibold">{title}</h1>
			<p class="text-sm text-neutral-400">{description}</p>
		</div>
		<div
			class="flex h-6 w-11 shrink-0 rounded-full p-1 transition-all duration-200 {checked
				? 'justify-end bg-(--accent-color)'
				: 'bg-zinc-700'}">
			<div class="h-4 w-4 rounded-full bg-white"></div>
		</div>
	</button>
{/if}
