<script lang="ts">
	import { getContext } from 'svelte';
	import { appLock, setLockEnabled } from '#lib/capacitor/biometricPlugin.svelte.ts';

	const settings: { title: string; description: string } = getContext('settings');

	settings.title = 'Security';
	settings.description = 'Security related settings';
</script>

{#if appLock.supported || appLock.enabled}
	<button
		role="switch"
		aria-checked={appLock.enabled}
		class="flex w-full cursor-pointer items-center justify-between gap-3 rounded bg-zinc-900 p-3 text-left"
		onclick={() => setLockEnabled(!appLock.enabled)}>
		<div>
			<h1 class="font-semibold">Biometric protection</h1>
			<p class="text-sm text-neutral-400">Require biometrics to open app</p>
		</div>
		<div
			class="flex h-6 w-11 shrink-0 rounded-full p-1 transition-all duration-200 {appLock.enabled
				? 'justify-end bg-(--accent-color)'
				: 'bg-zinc-700'}">
			<div class="h-4 w-4 rounded-full bg-white"></div>
		</div>
	</button>
{:else}
	<p class="text-neutral-400">Biometrics aren't available or set up on this device.</p>
{/if}
