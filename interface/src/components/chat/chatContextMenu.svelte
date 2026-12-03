<script lang="ts">
	import ContextMenu from '../core/ContextMenu.svelte';
	import type { Action } from '../../types/Action';
	import DeleteIcon from '../icons/DeleteIcon.svelte';
	import { activeChannel, activeServer, cache, messages } from '../store.svelte';
	import { getDataFromParent } from '#lib/getDataFomParent.ts';
	import apiRequest from '#lib/apiRequest.ts';
	import { HttpMethod } from '@concordia/core/schema/httpMethodSchema';

	let contextMenu: ContextMenu;

	export function openContextMenu(event: MouseEvent & { currentTarget: EventTarget & HTMLDivElement }) {
		// it's not any,but it complains :(
		// eslint-disable-next-line @typescript-eslint/no-unsafe-call
		contextMenu.handleContextMenu(event);
	}

	function deleteMessage(_target?: HTMLElement) {
		if (_target === undefined) return;
		const id = getDataFromParent(_target, 'data-messageId');
		if (id === null) return;

		messages.messages = messages.messages.filter(m => m.id !== id);

		void apiRequest(
			HttpMethod.DELETE,
			`${activeServer.serverURL}/channels/${activeChannel.channelId}/messages/${id}`,
			null,
			cache.server.get(activeServer.serverId)?.token,
		);
	}

	function guardDeleteMessage(_target?: HTMLElement) {
		if (_target === undefined) return false;
		const author = getDataFromParent(_target, 'data-authorId');

		if (author === null) return false;
		return author === cache.server.get(activeServer.serverId)?.identityId;
	}

	const actions: Action[] = $derived([
		{
			title: 'Delete message',
			onclick: deleteMessage,
			dangerous: true,
			icon: DeleteIcon,
			guard: guardDeleteMessage,
		},
	]);
</script>

<ContextMenu {actions} bind:this={contextMenu} />
