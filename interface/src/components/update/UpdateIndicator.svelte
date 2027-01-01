<script lang="ts">
	import { installUpdate, update } from '#lib/updater.svelte.js';
	import DownloadIcon from '../icons/DownloadIcon.svelte';
	import SpinnerIcon from '../icons/SpinnerIcon.svelte';

	const info = $derived(update.current);
</script>

{#if info.status !== 'idle'}
	<button
		class="hover:bg-accent relative flex h-10 w-10 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl bg-[#2c2c2c] hover:rounded-lg disabled:cursor-default disabled:bg-[#2c2c2c]"
		disabled={info.status !== 'available'}
		title={info.status === 'available' && info.error ? `Update failed: ${info.error}` : `Update to ${info.version}`}
		onclick={installUpdate}>
		{#if info.status === 'downloading'}
			<div class="fa-fade z-10 size-6">
				<DownloadIcon />
			</div>
			<div
				class="absolute inset-0 flex w-full flex-col items-center justify-center overflow-hidden rounded-lg transition-all duration-200">
				<div style={`width: ${info.percent}%; height: ${info.percent}%`} class="bg-accent rounded-lg"></div>
			</div>
		{:else if info.status === 'installing'}
			<div class="bg-accent flex size-full flex-col items-center justify-center rounded-xl">
				<div class="fa-spin size-6">
					<SpinnerIcon />
				</div>
			</div>
		{:else}
			<div class="h-6 w-6"><DownloadIcon /></div>
		{/if}
	</button>
{/if}
