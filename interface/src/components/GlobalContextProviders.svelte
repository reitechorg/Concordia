<script lang="ts">
	import type { Snippet } from 'svelte';
	import ContextMenuProvider from './core/ContextMenuProvider.svelte';
	import ModalContextProvider from './modals/ModalContextProvider.svelte';

	const { children }: { children: Snippet } = $props();
</script>

<ContextMenuProvider>
	<ModalContextProvider>
		{@render children()}
	</ModalContextProvider>
</ContextMenuProvider>
