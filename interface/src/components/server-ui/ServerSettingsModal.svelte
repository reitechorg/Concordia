<script lang="ts">
	import { goto } from '$app/navigation';
	import { MediaQuery } from 'svelte/reactivity';
	import { ModalType, type ModalProps } from '../../helpers/modal.svelte';
	import LeaveIcon from '../icons/LeaveIcon.svelte';
	import ServerIcon from '../icons/ServerIcon.svelte';
	import Modal from '../modals/Modal.svelte';
	import { activeServer } from '../store.svelte';
	import GeneralSettings from './settings/GeneralSettings.svelte';
	import { DragGesture } from '@use-gesture/vanilla';
	import { serverList } from '../servers-ui/getServers.svelte';

	let selectedIndex = $state(0);

	let img = serverList.servers.find(s => s.id === activeServer.serverId)?.iconUrl;

	const settings = [{ name: 'General', icon: ServerIcon }];

	const returnToServer = () => {
		void goto(`/servers/${activeServer.serverId}`);
	};

	interface Props extends ModalProps<boolean> {
		title: string;
	}

	const { close, title }: Props = $props();

	// Below Tailwind's sm breakpoint
	const mobile = new MediaQuery('width < 40rem');

	// Server rail (56px), plus the channel list (200px) when a server is open
	const width = 200;

	// null when not dragging
	let dragX: number | null = $state(null);
	const drawer = $state({ open: true });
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

<Modal manualClosingAllowed {close} type={ModalType.Large}>
	<div class="mb-2 flex h-10 w-full items-center justify-between border-b-2 border-b-zinc-900 px-2">
		<div class=""></div>
		<div class="flex items-center gap-2">
			<img src={img} class="h-4 w-4" alt="Server icon" />
			<p class="mt-0.5">
				{title} settings
			</p>
		</div>
		<button
			onclick={returnToServer}
			class="bg-background hover:bg-hover hover:border-accent size-8 cursor-pointer rounded-xl border border-zinc-700 p-2">
			<LeaveIcon />
		</button>
	</div>

	<!-- Sidebar -->
	<div class="overflow-hidden">
		<div
			{@attach swipe}
			class="swipe-row flex h-full flex-row"
			style:width={mobile.current ? `calc(100% + ${width}px)` : undefined}
			style:margin-left={mobile.current ? `${x - width}px` : undefined}
			style:transition={mobile.current && dragX === null ? 'margin-left 200ms ease-out' : 'none'}>
			<div class="flex h-[80vh] w-full rounded">
				<div class="flex h-full w-50 shrink-0 flex-col">
					{#each settings as setting, index (setting.name)}
						<button
							class={[
								'my-0.5 flex w-full cursor-pointer gap-2 rounded px-2 py-1.5 text-start font-light',
								selectedIndex === index ? 'bg-accent/80' : 'hover:bg-hover bg-zinc-950',
							]}
							onclick={() => {
								selectedIndex = index;
								drawer.open = false;
							}}>
							<div class="h-5 w-5">
								<setting.icon />
							</div>
							{setting.name}
						</button>
					{/each}
				</div>
				<div class="mt-0.5 ml-0.5 w-full overflow-hidden overflow-y-scroll">
					<div
						class="mt-0.5 ml-0.5 grid h-min w-full min-w-0 auto-rows-min grid-cols-1 gap-2 rounded rounded-b-xl p-2 md:grid-cols-2">
						{#if selectedIndex === 0}
							<GeneralSettings />
						{/if}
					</div>
				</div>
			</div>
		</div>
	</div>
</Modal>

<style>
	/* Set on every descendant, as nested scroll containers don't inherit the restriction and the browser would cancel the swipe */
	@media (width < 40rem) {
		.swipe-row,
		.swipe-row :global(*:not([data-no-swipe], [data-no-swipe] *)) {
			touch-action: pan-y;
		}
	}
</style>
