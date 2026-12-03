<script lang="ts">
	import type { Action } from '../../types/Action';
	import IconButton from './iconButton.svelte';

	const { actions }: { actions: Action[] } = $props();

	let visible = $state(false);
	let x = $state(0);
	let y = $state(0);

	function closeMenu() {
		visible = false;
	}

	let clickTarget: HTMLElement | undefined = $state(undefined);

	export function handleContextMenu(event: Pick<PointerEvent, 'clientX' | 'clientY' | 'target' | 'preventDefault'>) {
		event.preventDefault();
		clickTarget = event.target as HTMLElement;

		x = event.clientX;
		y = event.clientY;
		visible = true;
	}
</script>

<svelte:window
	onclick={closeMenu}
	onkeydown={(e: KeyboardEvent) => {
		if (e.key === 'Escape') closeMenu();
	}} />

{#if visible}
	<div class="absolute z-10 flex w-46 flex-col items-center rounded bg-[#161616] p-0.5" style="top: {y}px; left: {x}px;">
		<div class="flex h-full w-full flex-col gap-1 rounded border border-zinc-800 p-0.5 py-1 text-sm">
			{#each actions.filter(action => action.guard === undefined || action.guard(clickTarget)) as action, index (index)}
				<IconButton
					title={action.title}
					dangerous={action.dangerous}
					onclick={() => {
						if (clickTarget === null) return;
						action.onclick(clickTarget);
					}}>
					<div>
						<action.icon />
					</div>
				</IconButton>
			{/each}
		</div>
	</div>
{/if}
