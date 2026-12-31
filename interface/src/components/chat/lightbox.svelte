<script lang="ts">
	import ChevronLeft from '../icons/ChevronLeft.svelte';
	import ChevronRight from '../icons/ChevronRight.svelte';
	import LeaveIcon from '../icons/LeaveIcon.svelte';
	import LinkIcon from '../icons/LinkIcon.svelte';

	interface Props {
		index: number | null;
		urls: string[];
	}

	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	let { index = $bindable(), urls }: Props = $props();

	let dialog: HTMLDialogElement;

	function handleClose() {
		index = null;
	}

	$effect(() => {
		dialog.showModal();
	});

	function forward() {
		index = ((index ?? 0) + 1) % urls.length;
	}
	function back() {
		index = ((index ?? 0) === 0 ? urls.length : (index ?? 0)) - 1;
	}
</script>

<svelte:body
	onkeydown={e => {
		if (e.key === 'Escape') handleClose();
	}} />

<dialog
	bind:this={dialog}
	onoutroend={() => dialog.close()}
	closedby="any"
	oncancel={handleClose}
	onclose={handleClose}
	class="m-auto size-full flex-col bg-transparent text-white backdrop:bg-black/50 backdrop:backdrop-blur-[2px] open:flex">
	<div class="grid size-full grid-cols-[min-content_auto_min-content] grid-rows-[min-content_auto_min-content]">
		<div class="col-span-full flex items-center justify-end gap-2">
			<a
				href={urls[index ?? 0]}
				target="_blank"
				class="bg-background hover:bg-hover hover:border-accent size-10 cursor-pointer rounded-xl border border-zinc-700 p-2.5">
				<LinkIcon />
			</a>
			<button
				onclick={handleClose}
				class="bg-background hover:bg-hover hover:border-accent size-10 cursor-pointer rounded-xl border border-zinc-700 p-2.5">
				<LeaveIcon />
			</button>
		</div>
		<div class="col-span-full grid grid-cols-subgrid">
			<div class="flex items-center">
				{#if urls.length > 1}
					<button class="size-10 cursor-pointer text-zinc-400 hover:text-white" onclick={back}>
						<ChevronLeft />
					</button>
				{/if}
			</div>
			{#if index !== null}
				<div class="relative">
					<img src={urls[index]} alt="" class="absolute size-full object-scale-down object-center selection:bg-transparent" />
				</div>
			{/if}
			<div class="flex items-center">
				{#if urls.length > 1}
					<button class="size-10 cursor-pointer text-zinc-400 hover:text-white" onclick={forward}>
						<ChevronRight />
					</button>
				{/if}
			</div>
		</div>
		{#if urls.length > 1}
			<div class="col-span-full flex items-center justify-center gap-1 pt-4 selection:bg-transparent">
				{#each urls as url, i (i)}
					<button
						class={['group/image-list cursor-pointer', index === i ? 'opacity-80' : 'opacity-50 hover:opacity-65']}
						onclick={() => {
							index = i;
						}}>
						<img
							src={url}
							alt=""
							class="size-full h-20 w-13 bg-gray-50 object-cover group-first/image-list:rounded-l-2xl group-last/image-list:rounded-r-2xl" />
					</button>
				{/each}
			</div>
		{/if}
	</div>
</dialog>
