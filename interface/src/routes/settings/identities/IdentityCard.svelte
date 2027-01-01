<script lang="ts">
	import { deleteIdentity, getIdentity, setIdentityPicture } from '#lib/identityManagement.js';
	import type { RsaIdentity } from '@concordia/core/schema/rsaIdentitySchema';
	import StyledButton from '../../../components/core/styledButton.svelte';
	import EditIcon from '../../../components/icons/EditIcon.svelte';
	import { serverList } from '../../../components/servers-ui/getServers.svelte';
	import { pushErrorToast } from '../../../components/store.svelte';
	import { resizePicture } from '#lib/resizePicture.ts';

	type Props = {
		identity: RsaIdentity;
	};

	let deleted = $state(false);
	let hidden = $state(false);

	const { identity }: Props = $props();
	const serverCount = serverList.servers.filter(server => server.identityId === identity.id).length;

	let loading = $state(false);
	const deleteIdentityHandler = () => {
		if (serverCount > 0) return;
		if (loading) return;
		loading = true;

		deleteIdentity(identity.id);
		loading = false;

		deleted = getIdentity(identity.id) === undefined;
		setTimeout(() => {
			hidden = true;
		}, 1000);
	};

	async function change(event: Event & { currentTarget: HTMLInputElement }, id: string) {
		const file = event.currentTarget.files?.[0];
		if (!file) return;

		const url = URL.createObjectURL(file);
		try {
			setIdentityPicture(id, await resizePicture(url));
			window.location.reload();
		} catch (e) {
			console.error(e);
			pushErrorToast('Picture update failed', 'Could not read this image');
		} finally {
			URL.revokeObjectURL(url);
		}
	}
</script>

{#if !hidden}
	{#if deleted}
		<div class="flex justify-between rounded bg-zinc-900 p-2">
			<p class="text-neutral-400">Identity deleted</p>
		</div>
	{:else}
		<div class="flex justify-between rounded bg-zinc-900 p-2">
			<div class="flex w-full gap-2">
				<div class="relative aspect-square h-20 w-20 shrink-0 grow-0 overflow-hidden rounded">
					<label for={`pfp-${identity.id}`}>
						{#if identity.user.profilePictureUrl != null}
							<img src={identity.user.profilePictureUrl} class="size-20 object-cover" alt="" />
						{:else}
							<div class="flex size-20 items-center justify-center rounded bg-purple-700 text-4xl font-bold">
								{identity.user.username.slice(0, 2)}
							</div>
						{/if}
					</label>
					<input
						onchange={e => change(e, identity.id)}
						id={`pfp-${identity.id}`}
						name={`pfp-${identity.id}`}
						type="file"
						max="1"
						accept="image/*"
						class="hidden" />

					<div
						class="absolute right-1 bottom-1 flex h-6 w-6 flex-col items-center justify-center rounded bg-neutral-800 shadow-sm shadow-black">
						<div class="h-4 w-4">
							<EditIcon />
						</div>
					</div>
				</div>
				<div class="flex min-w-0 grow flex-col">
					<div class="flex gap-2">
						<h1 class="max-w-1/2 shrink-0 truncate font-bold">
							{identity.user.username}
						</h1>
						<p class="min-w-0 truncate text-zinc-300">{identity.id}</p>
					</div>
					<p class="wrap-break-word">
						{identity.user.description}
					</p>
					<p class="text-sm text-neutral-400">
						{#if serverCount === 0}
							Not used on this device
						{:else if serverCount === 1}
							1 server on this device
						{:else}
							{serverCount} servers on this device
						{/if}
					</p>
					<div class="self-end">
						{#if serverCount === 0}
							<div class="max-w-32">
								<StyledButton {loading} dangerous onclick={deleteIdentityHandler}>Delete identity</StyledButton>
							</div>
						{:else}
							<p class="text-neutral-400">Can't delete identity with servers</p>
						{/if}
					</div>
				</div>
			</div>
		</div>
	{/if}
{/if}

<style>
</style>
