<script lang="ts">
	const { children } = $props();
	import SideBar from '../../components/settings/sideBar.svelte';
	import { goto } from '$app/navigation';
	import { popHistory } from '$lib/history';
	import { setContext } from 'svelte';

	const escKeyHandler = (e: KeyboardEvent) => {
		if (e.key === 'Escape') {
			e.preventDefault();
			exitSettings();
		}
	};

	const exitSettings = () => {
		goto(popHistory() ?? '/');
	};

	let title = $state('');
	let description = $state('');

	setContext('settings', {
		set title(value: string) {
			title = value;
		},
		set description(value: string) {
			description = value;
		},
	});
</script>

<svelte:document onkeydown={escKeyHandler} />

<main class="h-[100vh]">
	<div class="flex h-full">
		<SideBar {exitSettings} />

		<div class="w-full">
			<div
				class="flex h-15 w-full flex-col justify-center border-l-1 border-l-neutral-700 bg-zinc-900 px-4">
				<h2 class="text-lg font-bold">{title}</h2>
				<p class="text-neutral-300">
					{description}
				</p>
			</div>
			<div class="px-4 py-2">
				{@render children()}
			</div>
		</div>
	</div>
</main>
