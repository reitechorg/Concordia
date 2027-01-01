<script lang="ts">
	import { goto } from '$app/navigation';
	import { generateRandomUsername } from '#lib/generators.js';
	import { createIdentity, mergeIdentities } from '#lib/identityManagement.js';
	import { autoFocus } from '#lib/use/autoFocus.svelte.js';
	import { validateUsername } from '#lib/validators.js';
	import StyledButton from '../../components/core/styledButton.svelte';
	import ChevronRight from '../../components/icons/ChevronRight.svelte';
	import { UpdateExisting } from '#lib/capacitor/dataKeeper.ts';
	import { Capacitor } from '@capacitor/core';
	import { pushErrorToast } from '../../components/store.svelte';
	import { rsa } from '#lib/ipc.ts';
	import ScanIdentities from '../settings/identities/scanIdentities.svelte';

	let username = $state('');
	let loading = $state(false);
	let errorMessage = $state<string | true>(true);

	const handleSubmit = async (e: SubmitEvent) => {
		e.preventDefault();

		errorMessage = validateUsername(username);
		if (errorMessage !== true) return;

		if (loading) return;
		loading = true;
		await createIdentity({ username, description: 'Main identity' });
		void UpdateExisting();
		loading = false;
		await goto('/');
	};

	const isAndroid = Capacitor.getPlatform() === 'android';
	let scanning = $state(false);

	async function importIdentity() {
		if (isAndroid) {
			scanning = true;
			return;
		}

		const [handle] = await window.showOpenFilePicker();
		const file = await handle.getFile();
		await importContent(await file.text());
	}

	const importContent = async (content: string) => {
		scanning = false;
		try {
			mergeIdentities(await rsa.import(content, '751842'));
			void goto('/');
		} catch (e) {
			console.error(e);
			pushErrorToast('Import failed', 'Could not import identities');
		}
	};
</script>

{#if scanning}
	<ScanIdentities onscanned={importContent} onclose={() => (scanning = false)} />
{/if}

<div class="flex h-screen w-full items-center justify-center bg-linear-to-tl from-[#654ea3] to-[#eaafc8]">
	<div class="bg-background flex flex-col gap-7 rounded-xl p-6">
		<div class="flex flex-row items-center justify-start gap-4">
			<img src="/icon.png" alt="Concordia" class="h-25 w-25" />
			<div>
				<h1 class="text-2xl font-bold">Welcome to Concordia!</h1>
				<p>Decentralised chatting platform</p>
			</div>
		</div>

		<div class="flex flex-col items-center gap-3">
			<h2>Tell us your name so we can greet you properly! 👋</h2>

			<form onsubmit={handleSubmit} class="flex flex-col items-center">
				<div class="flex overflow-hidden rounded-xl bg-white">
					<input
						use:autoFocus
						class="px-4 text-black outline-0"
						placeholder={generateRandomUsername()}
						bind:value={username}
						type="text"
						disabled={loading} />
					<div class="py-2 pr-2">
						<StyledButton type="submit" {loading}>
							<div class="h-4 w-4">
								<ChevronRight />
							</div>
						</StyledButton>
					</div>
				</div>
				<p class="mt-2 text-zinc-400">
					Already have an identity? <span onclick={importIdentity} class="cursor-pointer underline">Import it.</span>
				</p>
			</form>

			{#if errorMessage !== true}
				<p class="text-sm text-red-500">{errorMessage}</p>
			{/if}
			{#if loading}
				<p class="text-center text-neutral-400">This can take a few seconds, please wait...</p>
			{/if}
		</div>
	</div>
</div>

<style></style>
