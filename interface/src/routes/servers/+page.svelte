<script lang="ts">
	import { listIdentities } from '#lib/identityManagement.ts';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';

	onMount(() => {
		const identities = listIdentities();
		if (identities.length === 0) void goto('/setup');
	});
</script>

<div class="flex h-full w-full flex-col items-center justify-center">
	<h1 class="font-bold">No server found!</h1>
	<h2>Please join a server to use the app</h2>
</div>
