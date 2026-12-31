<script lang="ts">
	import type { Server } from '@concordia/core/schema/serverSchema';
	import type { Message } from '@concordia/core/schema/messageSchema';
	import { getChannels } from './serverCache';
	import ChatWindow from '../../../components/chat/chatWindow.svelte';
	import ChannelList from '../../../components/server-ui/channelList.svelte';
	import { goto } from '$app/navigation';
	import { serverList } from '../../../components/servers-ui/getServers.svelte';
	import { page } from '$app/state';
	import MessageBox from '../../../components/chat/messageBox.svelte';
	import { activeChannel, cache, drawer, messages } from '../../../components/store.svelte';
	import ServerActions from './ServerActions.svelte';
	import { activeServer } from '../../../components/store.svelte';
	import UserCard from '../../../components/core/UserCard.svelte';
	import { hasPermission, user as permUser } from '#lib/permissions/hasPermission.js';
	import apiRequest from '#lib/apiRequest.js';
	import { fade } from 'svelte/transition';
	import ChevronUp from '../../../components/icons/ChevronUp.svelte';
	import { HttpMethod } from '@concordia/core/schema/httpMethodSchema';
	import type { ApiUser } from '@concordia/core/api/ApiUser';
	import CreateChannelModal from '../../../components/server-ui/createChannelModal.svelte';
	import { contextMenu } from '../../../helpers/contextMenu.svelte';
	import { Permissions } from '../../../generated/enums';
	import PlusIcon from '../../../components/icons/PlusIcon.svelte';

	let server: Server | undefined = $state(undefined);
	let lastParam: number = -1;
	const servers: Server[] = serverList.servers;

	$effect(() => {
		const serverId = page.params.serverId;
		if (serverId === undefined) return;

		const cachedServer = cache.server.get(parseInt(serverId));

		if (cachedServer) {
			server = cachedServer;
		}

		void getData(parseInt(serverId));
	});

	async function getData(serverId: number) {
		// Prevents infinite loop
		if (lastParam === serverId) return;
		lastParam = serverId;

		// Make sure we have servers
		if (servers.length === 0) return goto('/servers');

		// Get the selected server
		const selectedServer = servers.find(server => server.id == serverId) ?? servers[0];
		if (!selectedServer) return goto('/servers');

		activeServer.serverId = serverId;
		activeServer.serverURL = selectedServer.serverUrl;

		// Get the channels
		selectedServer.channels = (await getChannels(selectedServer)) ?? [];

		// Update the state
		server = selectedServer;
		activeChannel.channelId = selectedServer?.channels[0]?.id;

		// Update cache
		cache.server.set(serverId, server);

		await getUser(server);

		// If we got a channel, get the messages
		if (activeChannel.channelId) messages.messages = await getMessages(selectedServer, activeChannel.channelId);
		return 0;
	}

	let isServerEditOpen = $state(false);
	function toggleServerEdit() {
		isServerEditOpen = !isServerEditOpen;
		// window.location.href = `/servers/${(server as Server).id}/edit`;
	}

	function closeServerEdit() {
		isServerEditOpen = false;
	}

	async function getMessages(server: Server, channelId: string) {
		try {
			const response = await fetch(`${server.serverUrl}/channels/${channelId}/messages`, {
				headers: {
					Authorization: server.token,
				},
			});
			const newMessages = (await response.json()) as Message[];
			return newMessages;
		} catch (e) {
			console.error(e);
		}
		return [];
	}

	async function selectChannel(channelId: string) {
		if (activeChannel.channelId === channelId && channelId !== 'none') return;
		if (server === undefined) return;
		if (channelId === 'none') channelId = server.channels[0].id;

		messages.messages = await getMessages(server, channelId);
		activeChannel.channelId = channelId;
	}

	async function getUser(server: Server) {
		const data = await apiRequest<ApiUser>(HttpMethod.GET, `${server.serverUrl}/user`, null, server.token);
		if (typeof data === 'boolean') {
			throw new Error('Failed to get user');
		}

		permUser.roles = data.data.roles;
	}

	// Update channel in case of change by channel being deleted
	$effect(() => {
		const channelId = activeChannel.channelId;
		void selectChannel(channelId);
	});

	function handleKeyboard(e: KeyboardEvent) {
		if (e.code === 'Escape') {
			e.preventDefault();

			if (isServerEditOpen) {
				closeServerEdit();
			}
		}
	}

	let isCreateChannelModalOpen = $state(false);
</script>

<svelte:window onkeydown={handleKeyboard} />

{#if server !== undefined}
	<div class="flex h-full w-full max-w-full min-w-0">
		<div id="sidebar" class="flex w-50 min-w-50 flex-col bg-zinc-950 px-2">
			<div class="relative w-full">
				<button onclick={toggleServerEdit} class="w-full rounded rounded-tr-lg p-1 outline-0">
					<div class="overflow flex w-full cursor-pointer justify-between overflow-hidden text-left font-semibold text-ellipsis">
						{server.name}
						<div class={`mt-0.5 h-4 w-4 ${!isServerEditOpen ? '-rotate-180' : ''} transition-all duration-150`}>
							<ChevronUp />
						</div>
					</div>
					<p class="overflow-elipsis max-h-10 overflow-hidden text-left text-sm text-neutral-500" title={server.description}>
						{server.description}
					</p>
				</button>

				<!-- Server edit menu -->
				{#if isServerEditOpen}
					<div transition:fade={{ duration: 100 }}>
						<ServerActions {closeServerEdit} {server} />
					</div>
				{/if}
			</div>
			<div
				class="mt-1 h-full w-full overflow-auto rounded"
				{@attach contextMenu([
					{
						title: 'Add channel',
						dangerous: false,
						guard: () => hasPermission(Permissions.CHANNEL_CREATE),
						onclick: () => {
							isCreateChannelModalOpen = true;
						},
						icon: PlusIcon,
					},
				])}>
				<CreateChannelModal bind:open={isCreateChannelModalOpen} {server} />

				<ChannelList
					{server}
					selectChannel={(id: string) => {
						drawer.open = false;
						void selectChannel(id);
					}}
					openCreateChannelModal={() => {
						isCreateChannelModalOpen = true;
					}}
					selectedChannel={activeChannel.channelId} />
			</div>
		</div>
		{#if activeChannel.channelId}
			{#key activeChannel.channelId}
				<div class="flex w-full min-w-0 flex-col pb-2">
					<ChatWindow messages={messages.messages} />
					<MessageBox {server} channelId={activeChannel.channelId} />
				</div>
			{/key}
		{:else}
			<div class="flex h-full w-full flex-col content-center justify-center">
				<h1 class="text-center font-bold">No channels found</h1>
				<h2 class="text-center">Please contact the server administrator if you believe this to be wrong</h2>
			</div>
		{/if}
	</div>
{/if}

<UserCard />

<style>
</style>
