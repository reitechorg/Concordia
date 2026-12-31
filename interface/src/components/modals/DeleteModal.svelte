<script lang="ts">
	import { ModalType, type ModalProps } from '../../helpers/modal.svelte';
	import Modal from './Modal.svelte';

	interface Props extends ModalProps<boolean> {
		title: string;
		message: string;
	}

	const { close, title, message }: Props = $props();
</script>

<Modal {close} type={ModalType.Dialog} manualClosingAllowed>
	<div class="flex min-w-100 flex-col gap-1 py-1">
		<h1 class="text-2xl font-bold text-red-500">{title}</h1>

		<div class="text-neutral-300">{message}</div>

		<div class="mt-4 grid grid-cols-2 border-t border-white/10">
			<button
				class="hover:bg-hover hover:text-on-accent cursor-pointer rounded-bl-lg border-r border-white/10 py-2 text-neutral-300 not-motion-reduce:transition-colors not-motion-reduce:duration-100"
				onclick={() => close(false)}>
				Cancel
			</button>
			<button
				class="cursor-pointer rounded-br-lg py-2 font-bold text-red-500 not-motion-reduce:transition-colors not-motion-reduce:duration-100 hover:bg-red-500 hover:text-white"
				onclick={() => close(true)}>
				Delete
			</button>
		</div>
	</div>
</Modal>
