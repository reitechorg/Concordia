<script lang="ts">
	import { parseMarkdownToHtml } from '#lib/markdown.js';
	import type { Message as MessageType } from '@concordia/core/schema/messageSchema';
	import FileDangerIcon from '../icons/FileDangerIcon.svelte';
	import LinkIcon from '../icons/LinkIcon.svelte';
	import { contextMenu } from '../../helpers/contextMenu.svelte';
	import DeleteIcon from '../icons/DeleteIcon.svelte';
	import { activeServer, cache, messages } from '../store.svelte';
	import { HttpMethod } from '@concordia/core/schema/httpMethodSchema';
	import apiRequest from '#lib/apiRequest.ts';
	import { hasPermission } from '#lib/permissions/hasPermission.ts';
	import { Permissions } from '../../generated/enums';
	import { useModals } from '../../helpers/modal.svelte';
	import DeleteModal from '../modals/DeleteModal.svelte';
	import Lightbox from './lightbox.svelte';

	type Props = {
		message: MessageType;
		hideAuthor?: boolean;
	};

	const { message, hideAuthor = false }: Props = $props();
	const modals = useModals();

	const parsedMessage = $derived(parseMarkdownToHtml(message.text as string));

	async function deleteMessage() {
		const confirmDelete = await modals.open(DeleteModal, {
			title: 'Delete message?',
			message: 'We will throw this one into the black hole. Are you sure?',
		});
		if (!confirmDelete) return;

		messages.messages = messages.messages.filter(({ id }) => id !== message.id);
		void apiRequest(
			HttpMethod.DELETE,
			`${activeServer.serverURL}/channels/${message.channelId}/messages/${message.id}`,
			null,
			cache.server.get(activeServer.serverId)?.token,
		);
	}

	const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
	const imageAttachements = $derived(message.files.filter(file => imageTypes.includes(file.mimetype)));
	let lightboxActiveIndex = $state<number | null>(null);
</script>

<div
	class={[
		'group/message mx-2 grid grid-cols-[2.5rem_auto] gap-x-3 rounded pl-2.5 wrap-anywhere hover:bg-neutral-900',
		!hideAuthor && 'mt-3 pt-2',
	]}
	{@attach contextMenu([
		{
			title: 'Delete message',
			onclick: deleteMessage,
			dangerous: true,
			icon: DeleteIcon,
			guard: () =>
				hasPermission(Permissions.MESSAGE_DELETE) || message.authorId === cache.server.get(activeServer.serverId)?.identityId,
		},
	])}>
	<div>
		{#if hideAuthor}
			<div class="flex text-sm text-neutral-400 not-group-hover/message:hidden">
				{new Date(message.createdAt).toLocaleTimeString().slice(0, 5)}
			</div>
		{:else}
			<div class="mt-1 aspect-square w-full">
				{#if message.author === null}
					<div class="flex size-full items-center justify-center rounded bg-purple-700 font-bold">De</div>
				{:else if message.author!.profileUrl}
					<img src={message.author!.profileUrl} class="size-full rounded" alt="" />
				{:else}
					<div class="flex size-full items-center justify-center rounded bg-purple-700 font-bold">
						{message.author!.name.slice(0, 2)}
					</div>
				{/if}
			</div>
		{/if}
	</div>
	<div class="flex flex-col">
		{#if !hideAuthor}
			<div class="flex items-baseline gap-3">
				<h1 class="font-semibold">
					{message.author !== null ? message.author!.name : 'Deleted user'}
				</h1>
				<p class="text-sm text-neutral-400">
					{new Date(message.createdAt).toDateString() === new Date().toDateString()
						? 'today'
						: new Date(message.createdAt).toLocaleDateString()} at {new Date(message.createdAt)
						.toLocaleTimeString()
						.slice(0, 5)}
				</p>
			</div>
		{/if}
		<div class="flex flex-col gap-2 text-zinc-200">
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			{@html parsedMessage}
			{#if message.files.length > 1 && message.files.length === imageAttachements.length}
				<div class="my-2 grid max-w-150 grid-cols-3 gap-2">
					{#each imageAttachements as image (image.id)}
						<button
							class="cursor-pointer rounded-xl bg-black/25 hover:bg-black/50"
							onclick={() => {
								lightboxActiveIndex = imageAttachements.findIndex(({ url }) => url === image.url);
							}}>
							<img src={image.url} alt="" class="aspect-video w-full rounded-md object-contain py-2" />
						</button>
					{/each}
				</div>
			{:else}
				{#each message.files as file (file)}
					<div class="py-2">
						{#if imageTypes.includes(file.mimetype)}
							<button
								class="cursor-pointer"
								onclick={() => {
									lightboxActiveIndex = imageAttachements.findIndex(({ url }) => url === file.url);
								}}>
								<img src={`${file.url}`} class="max-h-80 max-w-80 rounded object-cover" alt={file.filename} />
							</button>
						{:else}
							<div class="flex w-max items-center gap-3 rounded bg-zinc-800 p-1 px-2">
								<div class="h-6 w-6">
									<FileDangerIcon />
								</div>
								<div>
									{file.filename}
								</div>
								<button
									class="flex cursor-pointer items-center gap-2 rounded bg-zinc-900 p-2 px-3 transition-all duration-200 hover:bg-(--accent-color)"
									onclick={() => {
										open(file.url);
									}}>
									Open
									<div class="h-4 w-4">
										<LinkIcon />
									</div>
								</button>
							</div>
						{/if}
					</div>
				{/each}
			{/if}
		</div>
	</div>
</div>

{#if imageAttachements.length > 0 && lightboxActiveIndex !== null}
	<Lightbox bind:index={lightboxActiveIndex} urls={imageAttachements.map(({ url }) => url)} />
{/if}
