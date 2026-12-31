<script lang="ts">
	import type { Snippet } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { initModals } from '../../helpers/modal.svelte';

	const { children }: { children?: Snippet } = $props();
	const modals = initModals();

	afterNavigate(() => modals.closeAll());
</script>

{@render children?.()}

{#each modals.stack as modal (modal.id)}
	<modal.component {...modal.props} close={modal.close} />
{/each}
