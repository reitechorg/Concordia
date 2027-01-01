<script lang="ts">
	import { getContext } from 'svelte';
	import { appLock, setLockEnabled } from '#lib/capacitor/biometricPlugin.svelte.ts';
	import ToggleInput from '../../../components/inputs/ToggleInput.svelte';

	const settings: { title: string; description: string } = getContext('settings');

	settings.title = 'Security';
	settings.description = 'Security related settings';
</script>

{#if appLock.supported || appLock.enabled}
	<ToggleInput
		title="Biometric protection"
		description="Require biometrics to open app"
		checked={appLock.enabled}
		onclick={() => {
			void setLockEnabled(!appLock.enabled);
		}} />
{:else}
	<p class="text-neutral-400">Biometrics aren't available or set up on this device.</p>
{/if}
