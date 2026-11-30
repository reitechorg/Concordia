<script lang="ts">
	import type { Snippet } from 'svelte';
	interface Props {
		children: Snippet;
	}

	const { children }: Props = $props();
	import Sidebar from '../../components/core/sidebar.svelte';
</script>

<div class="flex h-screen flex-row">
	<Sidebar />
	{@render children()}
</div>
