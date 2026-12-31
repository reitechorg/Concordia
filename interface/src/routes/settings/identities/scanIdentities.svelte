<script lang="ts">
	import { startIdentityScan, stopIdentityScan, type ScanProgress } from '#lib/capacitor/scanIdentities.ts';
	import { onMount } from 'svelte';
	import StyledButton from '../../../components/core/styledButton.svelte';
	import { pushErrorToast } from '../../../components/store.svelte';

	type Props = {
		onscanned: (content: string) => void;
		onclose: () => void;
	};

	const { onscanned, onclose }: Props = $props();

	let progress = $state<ScanProgress>({ scanned: 0, total: 0 });
	let started = false;

	onMount(() => {
		let closed = false;
		document.documentElement.classList.add('scanning');

		startIdentityScan(p => (progress = p), onscanned)
			.then(() => {
				started = true;
				// Closed while the camera was still opening
				if (closed) void stopIdentityScan();
			})
			.catch(e => {
				console.error(e);
				pushErrorToast('Scan failed', 'Could not open the camera');
				onclose();
			});

		return () => {
			closed = true;
			document.documentElement.classList.remove('scanning');
			void stopIdentityScan();
		};
	});
</script>

<!-- Turn the camera off when the app goes to the background -->
<svelte:document
	onvisibilitychange={() => {
		if (document.hidden && started) onclose();
	}} />

<div
	data-no-swipe
	class="scanner-ui absolute bottom-0 left-0 z-50 flex h-40 w-full flex-col items-center justify-end gap-4 bg-(--background-color) p-8">
	<p class="text-lg">
		{progress.total ? `${progress.scanned} of ${progress.total} scanned` : 'Point the camera at the QR code'}
	</p>

	<StyledButton onclick={onclose}>Cancel</StyledButton>
</div>

<style>
	/* The camera is behind the WebView, so hide everything except this overlay */
	:global(html.scanning) {
		background: transparent;
	}
	:global(html.scanning body) {
		visibility: hidden;
	}
	.scanner-ui {
		visibility: visible;
	}
</style>
