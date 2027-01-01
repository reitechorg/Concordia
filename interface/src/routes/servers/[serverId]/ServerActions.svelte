<script lang="ts">
	import type { Server } from '@concordia/core/schema/serverSchema';
	import { clickOutside } from '#lib/use/clickOutside.svelte.js';
	import Settings from '../../../components/icons/SettingsIcon.svelte';
	import Leave from '../../../components/icons/LeaveIcon.svelte';
	import logoutFromServer from '#lib/logoutFromServer.js';
	import { goto } from '$app/navigation';
	import IconButton from '../../../components/core/iconButton.svelte';
	import { hasPermission } from '#lib/permissions/hasPermission.js';
	import { Permissions } from '../../../generated/enums';
	import PfpIcon from '../../../components/icons/PfpIcon.svelte';
	import { sendPfpUpdate } from '#lib/pfp/sendPfpUpdate.js';
	import type { Component } from 'svelte';
	import { useModals } from '../../../helpers/modal.svelte';
	import ServerSettingsModal from '../../../components/server-ui/ServerSettingsModal.svelte';
	import { activeServer } from '../../../components/store.svelte';
	import { serverList } from '../../../components/servers-ui/getServers.svelte';

	const { closeServerEdit, server }: { closeServerEdit: () => void; server: Server } = $props();

	type action = {
		title: string;
		icon?: Component;
		func: () => void;
		hasPermissions: () => boolean;
		danger?: boolean;
	};

	const modals = useModals();

	let actions: action[] = [
		{
			title: 'Update pfp',
			icon: PfpIcon,
			func: () => {
				void sendPfpUpdate(server);
				closeServerEdit();
			},
			hasPermissions: () => true,
		},
		{
			title: 'Server settings',
			icon: Settings,
			func: () => {
				void modals.open(ServerSettingsModal, {
					title: serverList.servers.find(s => s.id === activeServer.serverId)?.name || 'Server settings',
				});
				closeServerEdit();
			},
			hasPermissions: () => hasPermission(Permissions.SERVER_UPDATE),
		},
		{
			title: 'Leave server',
			icon: Leave,
			func: () => {
				void logoutFromServer(server);
				void goto('/'); // Redirect to home
			},
			hasPermissions: () => true,
			danger: true,
		},
	];
</script>

<div class="absolute top-9 left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 transform bg-[#161616]"></div>
<div
	class="absolute top-9 left-1/2 flex w-52 -translate-x-1/2 flex-col gap-1 rounded-lg bg-[#161616] p-1 text-sm"
	use:clickOutside={() => {
		closeServerEdit();
	}}>
	<div class="flex h-full w-full flex-col gap-1 rounded border border-zinc-800 p-0.5 py-1 text-sm">
		{#each actions.filter(action => action.hasPermissions()) as action (action)}
			<IconButton onclick={action.func} dangerous={action.danger ?? false} title={action.title}>
				<action.icon />
			</IconButton>
		{/each}
	</div>
</div>
