<script lang="ts">
	import type { Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { DragGesture } from '@use-gesture/vanilla';
	import { page } from '$app/state';
	import Sidebar from '../../components/core/sidebar.svelte';
	import { drawer } from '../../components/store.svelte';

	interface Props {
		children: Snippet;
	}

	const { children }: Props = $props();

	// Below Tailwind's sm breakpoint
	const mobile = new MediaQuery('width < 40rem');

	// Server rail (56px), plus the channel list (200px) when a server is open
	const width = $derived(page.params.serverId ? 256 : 56);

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

<div class="h-screen overflow-hidden">
	<!-- margin-left instead of transform, which would reposition fixed children (modals, context menus) -->
	<div
		{@attach swipe}
		class="swipe-row flex h-full flex-row"
		style:width={mobile.current ? `calc(100vw + ${width}px)` : undefined}
		style:margin-left={mobile.current ? `${x - width}px` : undefined}
		style:transition={mobile.current && dragX === null ? 'margin-left 200ms ease-out' : 'none'}>
		<Sidebar />
		{@render children()}
	</div>
</div>

<style>
	/* Set on every descendant, as nested scroll containers don't inherit the restriction and the browser would cancel the swipe */
	@media (width < 40rem) {
		.swipe-row,
		.swipe-row :global(*:not([data-no-swipe], [data-no-swipe] *)) {
			touch-action: pan-y;
		}
	}
</style>
