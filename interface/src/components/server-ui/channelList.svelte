<script lang="ts">
	import ChatIcon from '../icons/ChatIcon.svelte';
	import { contextMenu } from '../../helpers/contextMenu.svelte';
	import PlusIcon from '../icons/PlusIcon.svelte';
	import DeleteIcon from '../icons/DeleteIcon.svelte';
	import { hasPermission } from '#lib/permissions/hasPermission.ts';
	import { Permissions } from '../../generated/enums';
	import { deleteChannel } from '#lib/channels/deleteChannel.ts';
	import type { Server } from '@concordia/core/schema/serverSchema';
	import { useModals } from '../../helpers/modal.svelte';
	import DeleteModal from '../modals/DeleteModal.svelte';

	let {
		selectChannel,
		selectedChannel,
		openCreateChannelModal,
		server,
	}: {
		selectChannel: (id: string) => void;
		selectedChannel: string;
		openCreateChannelModal?: () => void;
		server: Server;
	} = $props();

	const modals = useModals();
</script>

{#each server.channels as channel (channel.id)}
	<button
		onclick={() => selectChannel(channel.id)}
		{@attach contextMenu([
			{
				title: 'Add channel',
				dangerous: false,
				guard: () => openCreateChannelModal !== undefined && hasPermission(Permissions.CHANNEL_CREATE),
				onclick: () => {
					openCreateChannelModal?.();
				},
				icon: PlusIcon,
			},
			{
				title: 'Delete channel',
				dangerous: true,
				guard: () => hasPermission(Permissions.CHANNEL_DELETE),
				onclick: async () => {
					const confirm = await modals.open(DeleteModal, {
						title: `Delete ${channel.title}?`,
						message: 'This action cannot be reverted!',
					});
					if (!confirm) return;
					await deleteChannel(channel.id, server);
				},
				icon: DeleteIcon,
			},
		])}
		style={channel.id === selectedChannel ? 'background-color: #FFFFFF33;' : ''}
		class="my-0.5 flex w-full cursor-pointer gap-1 rounded bg-neutral-950 px-2 py-1 text-start text-sm font-light">
		<div class="h-5 w-5">
			<ChatIcon />
		</div>
		<p class="first-letter:uppercase">
			{channel.title}
		</p>
	</button>
{:else}
	<div class="align-center flex h-full w-full flex-col justify-center">
		<h1 class="text-center font-semibold">No channels found</h1>
	</div>
{/each}
