<script lang="ts">
	import type { Snippet } from 'svelte';
	import { initContextMenu, type ContextMenuCtx } from '../../helpers/contextMenu.svelte';
	import IconButton from './iconButton.svelte';

	let menuState = $state<ContextMenuCtx>({
		actions: [],
		visible: false,
		x: 0,
		y: 0,
	});

	initContextMenu(menuState);

	const { children }: { children?: Snippet } = $props();
	const visibleActions = $derived(menuState.actions.filter(action => action.guard === undefined || action.guard()));

	function closeMenu() {
		menuState.visible = false;
	}
</script>

<svelte:window
	onclick={closeMenu}
	onkeydown={(e: KeyboardEvent) => {
		if (e.key === 'Escape') closeMenu();
	}} />

{@render children?.()}

{#if menuState.visible && visibleActions.length > 0}
	<div
		class="absolute z-10 flex w-46 flex-col items-center rounded bg-[#161616] p-0.5"
		style="top: {menuState.y}px; left: {menuState.x}px;">
		<div class="flex h-full w-full flex-col gap-1 rounded border border-zinc-800 p-0.5 py-1 text-sm">
			{#each visibleActions as action, index (index)}
				<IconButton
					title={action.title}
					dangerous={action.dangerous}
					onclick={() => {
						void action.onclick();
					}}>
					<div>
						<action.icon />
					</div>
				</IconButton>
			{/each}
		</div>
	</div>
{/if}
