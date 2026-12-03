<script lang="ts">
	import CreateChannelModal from './createChannelModal.svelte';
	import { deleteChannel as DeleteChannel } from '#lib/channels/deleteChannel.js';
	import { hasPermission } from '#lib/permissions/hasPermission.js';
	import { Permissions } from '../../generated/enums';
	import ContextMenu from '../core/ContextMenu.svelte';
	import type { Server } from '@concordia/core/schema/serverSchema';
	import type { Action } from '../../types/Action';
	import DeleteIcon from '../icons/DeleteIcon.svelte';
	import PlusIcon from '../icons/PlusIcon.svelte';
	import { getDataFromParent } from '#lib/getDataFomParent.ts';

	let { server }: { server: Server } = $props();

	let open = $state(false);

	let contextMenu: ContextMenu;

	export function openContextMenu(event: MouseEvent & { currentTarget: EventTarget & HTMLDivElement }) {
		// it's not any,but it complains :(
		// eslint-disable-next-line @typescript-eslint/no-unsafe-call
		contextMenu.handleContextMenu(event);
	}

	function deleteChannel(_target?: HTMLElement) {
		if (_target === undefined) return;
		const id = getDataFromParent(_target, 'data-id');

		if (id === null) return;

		void DeleteChannel(id, server);
	}

	function createChannel(_target?: HTMLElement) {
		open = true;
	}

	const actions: Action[] = $derived([
		{
			title: 'Add channel',
			dangerous: false,
			guard: () => hasPermission(Permissions.CHANNEL_CREATE),
			onclick: createChannel,
			icon: PlusIcon,
		},
		{
			title: 'Delete channel',
			dangerous: true,
			guard: () => hasPermission(Permissions.CHANNEL_DELETE),
			onclick: deleteChannel,
			icon: DeleteIcon,
		},
	]);
</script>

<ContextMenu {actions} bind:this={contextMenu} />

<CreateChannelModal bind:open {server} />
