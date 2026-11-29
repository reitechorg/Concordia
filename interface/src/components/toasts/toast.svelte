<script lang="ts">
	import { sleep } from '#lib/sleep.js';
	import type { Toast } from '../../types/LocalData';
	import { toasts } from '../store.svelte';
	import { quadInOut } from 'svelte/easing';

	let toast = $state<Toast | null>(null);
	let visible = $state(false);

	$effect(() => {
		if (toasts.toasts.length > 0 && !toast && !visible) {
			const toast = toasts.toasts.pop();
			if (!toast) {
				throw new Error('Failed to show toast');
			}
			void showToast(toast);
		}
	});

	async function showToast(newToast: Toast) {
		toast = newToast;
		visible = true;
		await sleep(2000);
		toast = null;
		await sleep(150);
		visible = false;
	}

	function notificationTransition(
		node: HTMLElement,
		params: { delay?: number; duration?: number },
	) {
		return {
			depay: params.delay || 0,
			duration: params.duration || 400,
			easing: quadInOut,
			css: (t: number, u: number) => `right: -${u * 50}%`,
		};
	}
</script>

{#if toast && visible}
	<div
		transition:notificationTransition={{ delay: 0, duration: 150 }}
		class="absolute top-2 right-2 z-10 h-20 w-72 transition-all duration-200">
		<div class="absolute flex w-full items-center gap-2 rounded bg-zinc-950 p-2">
			<div
				class="rounded {toast.level === 'INFO'
					? 'bg-green-600'
					: toast.level === 'WARN'
						? 'bg-yellow-600'
						: 'bg-red-600'} p-2">
				<div class="h-6 w-6">
					<toast.icon />
				</div>
			</div>
			<div class="flex flex-col">
				<h1 class="font-bold">{toast.title}</h1>
				<p class="text-sm text-pretty">{toast.description}</p>
			</div>
		</div>
	</div>
{/if}
