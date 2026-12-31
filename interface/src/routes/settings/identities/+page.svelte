<script lang="ts">
	import { listIdentities, saveIdentities } from '#lib/identityManagement.js';
	import { getContext } from 'svelte';
	import StyledButton from '../../../components/core/styledButton.svelte';
	import ExportIcon from '../../../components/icons/ExportIcon.svelte';
	import ImportIcon from '../../../components/icons/ImportIcon.svelte';
	import PlusIcon from '../../../components/icons/PlusIcon.svelte';
	import AddIdentityModal from './addIdentityModal.svelte';
	import IdentityCard from './IdentityCard.svelte';
	import { rsa } from '#lib/ipc.ts';
	import { renderSVG } from 'uqr';
	const settings: { title: string; description: string } = getContext('settings');
	import { Capacitor } from '@capacitor/core';
	import ScanIdentities from './scanIdentities.svelte';
	import { pushErrorToast } from '../../../components/store.svelte';
	import QRReadIcon from '../../../components/icons/QRReadIcon.svelte';

	settings.title = 'Manage identities';
	settings.description = 'Never share your identities with anyone.';

	let open = $state(false);
	let identities = $state(listIdentities());
	let exportDialog = $state<HTMLDialogElement>();
	let codes = $state<string[]>([]);
	let page = $state(0);
	let svg = $derived(codes[page] ? renderSVG(codes[page], { ecc: 'M', border: 4 }) : '');
	// eslint-disable-next-line no-undef
	let interval = $state<NodeJS.Timeout>();
	const CHUNK = 400;

	const splitForQR = (content: string) => {
		const id = Array.from(crypto.getRandomValues(new Uint8Array(4)), b => (b % 36).toString(36))
			.join('')
			.toUpperCase();
		const total = Math.ceil(content.length / CHUNK);
		return Array.from({ length: total }, (_, i) => `${i + 1}/${total}:${id}:${content.slice(i * CHUNK, (i + 1) * CHUNK)}`);
	};

	const createIdentity = () => {
		open = true;
	};

	$effect(() => {
		if (!open) identities = listIdentities();
	});

	const exportIdentities = async () => {
		codes = splitForQR(await rsa.export(listIdentities(), '751842'));
		page = 0;
		exportDialog?.showModal();
		interval = setInterval(() => {
			if (page < codes.length - 1) page++;
			else page = 0;
		}, 100);
	};

	const toFile = async () => {
		// Get file
		const handle = await window.showSaveFilePicker({
			suggestedName: 'identities_export',
		});

		if (!handle) return;

		const writeable = await handle.createWritable();

		// Write to file
		await writeable.write(await rsa.export(listIdentities(), '751842'));
		await writeable.close();
	};

	const isAndroid = Capacitor.getPlatform() === 'android';
	let scanning = $state(false);

	const importContent = async (content: string) => {
		scanning = false;
		try {
			const result = await rsa.import(content, '751842');
			const ids = new Set(result.map(i => i.id));
			saveIdentities([...listIdentities().filter(i => !ids.has(i.id)), ...result]);
			identities = listIdentities();
		} catch (e) {
			console.error(e);
			pushErrorToast('Import failed', 'Could not import identities');
		}
	};

	const importIdentities = async () => {
		const [handle] = await window.showOpenFilePicker();
		const file = await handle.getFile();
		await importContent(await file.text());
	};

	const importIdentitiesQR = () => {
		if (isAndroid) {
			scanning = true;
		}
	};
</script>

<AddIdentityModal bind:open />

{#if scanning}
	<ScanIdentities onscanned={importContent} onclose={() => (scanning = false)} />
{/if}

<dialog
	id="exportDialog"
	class="top-1/2 left-1/2 max-w-72 -translate-x-1/2 -translate-y-1/2 rounded bg-zinc-900 p-4 text-white"
	closedby="any"
	onclose={() => {
		codes = [];
		clearInterval(interval);
	}}
	bind:this={exportDialog}>
	<div class="flex h-full w-full flex-col items-center gap-2">
		<h1 class="text-lg font-bold">Identity export</h1>
		<p class="text-center text-sm font-semibold text-red-500">Do not share QR code or file with anyone, contains sensitive data</p>
		<div class="group relative flex h-50 w-50 flex-col items-center justify-center overflow-hidden rounded bg-white p-2">
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			{@html svg}
			<div
				class="absolute top-0 left-0 z-10 flex h-full w-full flex-col items-center justify-center backdrop-blur-xs transition-all duration-200 group-hover:opacity-0">
				<h1 class="text-lg font-bold text-zinc-950">Hover to unblur</h1>
			</div>
		</div>
		<StyledButton onclick={() => toFile()}>Save to file</StyledButton>
	</div>
</dialog>

<div class="pb-20">
	<div class="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
		<p class="text-sm font-light">
			Identities are your access keys used to login into Concordia servers. <br />
			We recommend you to backup them in a secure place. <br />
			If you lose them you will be unable to access your accounts ever again.
		</p>
		<div class="flex shrink-0 flex-wrap gap-2 md:flex-col">
			<div class="max-w-42">
				<StyledButton onclick={importIdentities}>
					<div class="mr-2 h-6 w-6">
						<ImportIcon />
					</div>
					Import identities
				</StyledButton>
			</div>
			{#if isAndroid}
				<div class="max-w-42">
					<StyledButton onclick={importIdentitiesQR}>
						<div class="mr-2 h-6 w-6">
							<QRReadIcon />
						</div>
						Import from QR
					</StyledButton>
				</div>
			{/if}
			<div class="max-w-42">
				<StyledButton onclick={exportIdentities}>
					<div class="mr-2 h-6 w-6">
						<ExportIcon />
					</div>
					Export identities
				</StyledButton>
			</div>
		</div>
	</div>

	<div class="flex flex-col gap-2">
		{#each identities as identity (identity.id)}
			<IdentityCard {identity} />
		{:else}
			<p class="text-center">No identities found</p>
		{/each}
		<button onclick={createIdentity} class="flex cursor-pointer items-center justify-center gap-2 rounded bg-zinc-900 p-2">
			<div class="mb-0.5 h-5 w-5">
				<PlusIcon />
			</div>
			<p>Add an identity</p>
		</button>
	</div>
</div>
