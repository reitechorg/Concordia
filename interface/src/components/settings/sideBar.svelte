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

		<div class="flex flex-col p-2">
			{#each settings as setting (setting.path)}
				<a
					class={[
						'my-0.5 flex w-full cursor-pointer gap-2 rounded px-2 py-1.5 text-start font-light',
						page.url.pathname === setting.path ? 'bg-accent/80' : 'hover:bg-hover bg-neutral-950',
					]}
					href={setting.path}>
					<div class="h-5 w-5">
						<setting.icon />
					</div>
					{setting.name}
				</a>
			{/each}
		</div>
	</div>

	<div class="absolute bottom-2 w-full text-center text-sm text-zinc-600">v{version}</div>
</div>
