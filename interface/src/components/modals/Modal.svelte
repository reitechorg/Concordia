<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cubicOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';
	import { appLock } from '#lib/capacitor/biometricPlugin.svelte.ts';
	import { ModalType } from '../../helpers/modal.svelte';

	interface Props {
		close: () => void;
		children: Snippet;
		type: ModalType;
		manualClosingAllowed: boolean;
		header?: Snippet;
		footer?: Snippet;
	}

	const { close, children, header, footer, type, manualClosingAllowed }: Props = $props();
	const titleId = $props.id();

	const typeClasses: Record<ModalType, string> = {
		[ModalType.Dialog]: 'm-auto max-h-[90dvh] max-w-[min(90vw,40rem)] rounded-2xl',
		[ModalType.Sidebar]: 'mr-0 ml-auto h-dvh max-h-none w-full max-w-sm rounded-l-2xl',
		[ModalType.Large]: 'm-auto h-[90dvh] max-h-none w-[90dvw] max-w-none jusify-self-center rounded-2xl',
	};

	let dialog: HTMLDialogElement;

	function modalTransition(_node: Element, { type }: { type: ModalType }) {
		const reduced = prefersReducedMotion.current;
		const sidebar = type === ModalType.Sidebar;

		return {
			duration: sidebar ? 250 : 180,
			easing: cubicOut,
			css: (t: number, u: number) => {
				// Svelte can't animate ::backdrop directly, but it inherits this variable
				const backdrop = `--modal-progress: ${t};`;
				if (reduced) return `${backdrop} opacity: ${t}`;
				if (sidebar) return `${backdrop} transform: translateX(${u * 100}%)`;
				return `${backdrop} opacity: ${t}; transform: scale(${0.9 + 0.1 * t})`;
			},
		};
	}

	// A modal dialog renders above the lock screen and makes it unclickable, so hide it while locked
	$effect(() => {
		if (appLock.locked) dialog.close();
		else dialog.showModal();
	});

	function handleCancel(e: Event) {
		// File inputs inside the modal also fire a bubbling cancel event
		if (e.target !== e.currentTarget) return;

		// The browser would hide the dialog before the closing animation could play
		e.preventDefault();
		if (manualClosingAllowed) close();
	}

	function handleClose() {
		// Already removed after the closing animation
		if (!dialog?.isConnected) return;
		if (appLock.locked || dialog.open) return;

		// Browsers without closedby support let a repeated Esc through even when cancel is prevented
		if (manualClosingAllowed) close();
		else dialog.showModal();
	}
</script>

<dialog
	bind:this={dialog}
	transition:modalTransition|global={{ type }}
	onoutroend={() => dialog.close()}
	closedby={manualClosingAllowed ? 'any' : 'none'}
	aria-labelledby={header ? titleId : undefined}
	oncancel={handleCancel}
	onclose={handleClose}
	class="{typeClasses[
		type
	]} flex-col bg-[#1c1c1c] text-white backdrop:bg-black/50 backdrop:opacity-(--modal-progress,1) backdrop:backdrop-blur-[2px] open:flex">
	{#if header}
		<div id={titleId} class="shrink-0 grow-0 border-b border-white/10 px-4 py-2">
			{@render header()}
		</div>
	{/if}
	<div class="shrink grow overflow-y-auto px-4 py-2">
		{@render children()}
	</div>
	{#if footer}
		<div class="shrink-0 grow-0 border-t border-white/10 px-4 py-2">
			{@render footer()}
		</div>
	{/if}
</dialog>
