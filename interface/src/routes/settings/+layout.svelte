<script lang="ts">
	import SideBar from '../../components/settings/sideBar.svelte';
	import { goto } from '$app/navigation';
	import { popHistory } from '#lib/history.js';
	import { setContext, type Snippet } from 'svelte';
	const { children }: { children: Snippet } = $props();
	import { MediaQuery } from 'svelte/reactivity';
	import { DragGesture } from '@use-gesture/vanilla';
	import { drawer } from '../../components/store.svelte';

	const escKeyHandler = async (e: KeyboardEvent) => {
		if (e.key === 'Escape') {
			e.preventDefault();
			await exitSettings();
		}
	};

	const exitSettings = async () => {
		await goto(popHistory() ?? '/');
	};

	let title = $state('');
	let description = $state('');

	setContext('settings', {
		set title(value: string) {
			title = value;
		},
		set description(value: string) {
			description = value;
		},
	});

	// Below Tailwind's sm breakpoint
	const mobile = new MediaQuery('width < 40rem');

	// Server rail (56px), plus the channel list (200px) when a server is open
	const width = 200;

	// null when not dragging
	let dragX: number | null = $state(null);
	const x = $derived(dragX ?? (drawer.open ? width : 0));

	function swipe(node: HTMLElement) {
		if (!mobile.current) return;

		const gesture = new DragGesture(
			node,
			({ event, first, last, canceled, cancel, movement: [mx], velocity: [vx], direction: [dir] }) => {
				if (first && (event.target as Element).closest('[data-no-swipe]')) return cancel();

				// Return to the previous state
				if (canceled || event.type === 'pointercancel') {
					dragX = null;
					return;
				}

				const next = Math.min(width, Math.max(0, (drawer.open ? width : 0) + mx));

				if (last) {
					// A flick follows its direction, a slow drag goes to the nearest side
					drawer.open = vx > 0.25 ? dir > 0 : next > width / 2;
					dragX = null;
				} else {
					dragX = next;
				}
			},
			// Without keys: false, arrow keys count as drags, even while typing
			{ axis: 'x', filterTaps: true, pointer: { keys: false } },
		);

		return () => {
			gesture.destroy();
			dragX = null;
		};
	}
</script>

<svelte:document onkeydown={escKeyHandler} />

<main class="h-screen overflow-hidden">
	<div
		{@attach swipe}
		class="swipe-row flex h-full flex-row"
		style:width={mobile.current ? `calc(100vw + ${width}px)` : undefined}
		style:margin-left={mobile.current ? `${x - width}px` : undefined}
		style:transition={mobile.current && dragX === null ? 'margin-left 200ms ease-out' : 'none'}>
		<SideBar {exitSettings} />
		<div class="flex w-full min-w-0 flex-col">
			<div class="flex min-h-15 w-full shrink-0 flex-col justify-center border-l border-l-neutral-700 bg-zinc-900 px-4">
				<h2 class="text-lg font-bold">{title}</h2>
				<p class="text-neutral-300">
					{description}
				</p>
			</div>
			<div class="min-h-0 flex-1 overflow-y-auto px-4 py-2">
				{@render children()}
			</div>
		</div>
	</div>
</main>

<style>
	/* Set on every descendant, as nested scroll containers don't inherit the restriction and the browser would cancel the swipe */
	@media (width < 36rem) {
		.swipe-row,
		.swipe-row :global(*:not([data-no-swipe], [data-no-swipe] *)) {
			touch-action: pan-y;
		}
	}
</style>
