<script lang="ts">
	import { version } from '$app/env';
	import { page } from '$app/state';
	import ChevronLeft from '../icons/ChevronLeft.svelte';
	import IdentityIcon from '../icons/IdentityIcon.svelte';
	import SecurityIcon from '../icons/SecurityIcon.svelte';
	import ServerIcon from '../icons/ServerIcon.svelte';

	const { exitSettings } = $props();

	const settings = [
		{ name: 'Servers', path: '/settings/servers', icon: ServerIcon },
		{ name: 'Identities', path: '/settings/identities', icon: IdentityIcon },
		{ name: 'Security', path: '/settings/security', icon: SecurityIcon },
	];
</script>

<div class="relative w-50 shrink-0 bg-zinc-950">
	<div class="flex flex-col gap-1">
		<div class="flex h-15 w-full rounded bg-zinc-900 px-2">
			<button class="flex w-full cursor-pointer items-center justify-start gap-2" onclick={exitSettings}>
				<div class="h-5 w-5">
					<ChevronLeft />
				</div>
				<h1 class="text-lg font-bold">Home</h1>
			</button>
		</div>

		{#each settings as setting (setting.path)}
			<a
				class="mx-1 flex items-center gap-2 rounded px-2 {page.url.pathname === setting.path
					? 'bg-[#FFFFFF33]'
					: 'hover:bg-(--hover-color)'} transition-all duration-200"
				href={setting.path}>
				<div class="h-5 w-5">
					<setting.icon />
				</div>
				{setting.name}
			</a>
		{/each}
	</div>

	<div class="absolute bottom-2 w-full text-center text-sm text-zinc-600">v{version}</div>
</div>
