<script lang="ts">
	import type { Server } from '@concordia/core/schema/serverSchema';
	import { createId } from '@paralleldrive/cuid2';
	import EmojiKeyboard from '../emoji/EmojiKeyboard.svelte';
	import Attachment from './attachment.svelte';
	import FileIcon from '../icons/FileIcon.svelte';
	import ImageIcon from '../icons/ImageIcon.svelte';
	import PollIcon from '../icons/PollIcon.svelte';
	import GameIcon from '../icons/GameIcon.svelte';
	import EmojiIcon from '../icons/EmojiIcon.svelte';
	import SendIcon from '../icons/SendIcon.svelte';
	import {
		activeChannel,
		activeServer,
		cache,
		PENDING_PREFIX,
		pushErrorToast,
		pushInfoToast,
		pushMessage,
		pushWarningToast,
	} from '../store.svelte';

	type Props = {
		server: Server;
		channelId: string;
	};

	const { server, channelId }: Props = $props();

	let isEmojiKeyboardVisible = $state(false);
	let message = $state('');
	let inputElement: HTMLInputElement;
	let attachments: File[] = $state([]);

	const sendMessage = async () => {
		const messageToSend = message.trim();

		const nonce = `${PENDING_PREFIX}${createId()}`;

		const formData = new FormData();
		formData.append('message', messageToSend);
		formData.append('nonce', nonce);
		if (messageToSend.length === 0 && attachments.length === 0) return;

		attachments.forEach(file => formData.append('file', file));

		attachments = [];
		message = '';

		if (isEmojiKeyboardVisible) isEmojiKeyboardVisible = false;

		const currentServer = cache.server.get(activeServer.serverId);
		const currentChannel = currentServer?.channels.find(c => c.id === activeChannel.channelId);

		const hopeMessage = {
			id: nonce,
			text: messageToSend,
			files: [],
			authorId: currentServer!.identity!.id,
			channelId: currentChannel!.id,
			createdAt: new Date(),
			updatedAt: new Date(),
			author: {
				id: currentServer!.identity!.id,
				name: currentServer!.identity!.user.username,
				profileUrl: currentServer!.identity!.user.profilePictureUrl ?? null,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
		};

		pushMessage(hopeMessage);

		const response = await fetch(`${server.serverUrl}/channels/${channelId}/messages`, {
			method: 'POST',
			headers: {
				authorization: server.token,
			},
			body: formData,
		});

		if (response.status != 200) {
			pushErrorToast('Failed to send message', "Server didn't respond with 200");
		}
	};

	const enterCheck = (e: KeyboardEvent) => {
		if (e.key === 'Enter') {
			e.preventDefault();
			void sendMessage();
		}
	};

	let fileInput: HTMLInputElement;
	const trrigetAttachment = () => {
		fileInput.click();
	};

	const handleAttachment = (e: Event) => {
		const target = e.target as HTMLInputElement;

		if (target.files === null) return;
		const files: File[] = Array.from(target.files);
		files.forEach(file => attachments.push(file));
		attachments = attachments; // Trigger reactivity
	};

	let lastCursorPos = 0;
	let lastCursorPosEnd = 0;
	const toggleEmojiKeyboard = () => {
		if (!isEmojiKeyboardVisible) {
			lastCursorPos = inputElement.selectionStart || 0;
			lastCursorPosEnd = inputElement.selectionEnd || 0;
		} else {
			setTimeout(() => {
				inputElement.focus();
				inputElement.setSelectionRange(lastCursorPos, lastCursorPosEnd);
			}, 0);
		}

		isEmojiKeyboardVisible = !isEmojiKeyboardVisible;
	};
	const closeEmojiKeyboard = () => {
		if (isEmojiKeyboardVisible) toggleEmojiKeyboard();
	};
	const insertEmoji = (emoji: string, close: boolean) => {
		const insertSpaceOnEnd = lastCursorPos === lastCursorPosEnd && lastCursorPos === message.length;
		if (insertSpaceOnEnd) emoji += ' ';
		message = message.slice(0, lastCursorPos) + emoji + message.slice(lastCursorPosEnd);
		lastCursorPos += emoji.length;
		lastCursorPosEnd = lastCursorPos;

		if (close) closeEmojiKeyboard();
	};
</script>

<div class="relative flex w-full px-1 pr-5">
	<!-- Do not delete, used for getting Attachment -->
	<input type="file" bind:this={fileInput} style="display:none;" onchange={handleAttachment} multiple />
	<div class="flex w-full flex-col overflow-hidden">
		<!-- Message Box -->
		<div class="flex w-full flex-col items-center rounded-lg bg-zinc-800 sm:items-start">
			<!-- Attachment list -->
			{#if attachments.length > 0}
				<div data-no-swipe class="flex w-full gap-2 overflow-x-auto px-4 pt-2">
					{#each attachments as attachment (attachment)}
						<Attachment
							{attachment}
							remove={() => {
								attachments = attachments.filter(file => file !== attachment);
							}} />
					{/each}
				</div>
			{/if}

			<!-- Send message -->
			<div class="flex w-full">
				<input
					onkeypress={enterCheck}
					type="text"
					bind:value={message}
					bind:this={inputElement}
					placeholder="Type a message"
					class="w-full px-4 py-2 text-white outline-0" />
				<button
					onclick={toggleEmojiKeyboard}
					class="flex cursor-pointer flex-col items-center justify-center text-neutral-300 transition-all duration-200 hover:text-white">
					<div class="h-6 w-6">
						<EmojiIcon />
					</div>
				</button>
				<button
					onclick={sendMessage}
					class="m-1 flex h-10 w-10 flex-col items-center justify-center rounded bg-zinc-800"
					class:color={message.length > 0 || attachments.length > 0}>
					<div class="h-5 w-5 cursor-pointer text-neutral-300 transition-all duration-200 hover:text-white">
						<SendIcon />
					</div>
				</button>
			</div>
		</div>

		<!-- Tools -->
		<div class="flex gap-2 px-0 py-2">
			<button
				class="flex cursor-pointer items-center gap-2 rounded-full border border-dashed px-3 py-1 text-xs text-neutral-300 transition-all duration-200 hover:bg-zinc-900 hover:text-white"
				onclick={() => pushInfoToast('TODO', 'This function is WIP')}>
				<div class="h-4 w-4">
					<ImageIcon />
				</div>
				GIF
			</button>
			<button
				class="flex cursor-pointer items-center gap-2 rounded-full border border-dashed px-3 py-1 text-xs text-neutral-300 transition-all duration-200 hover:bg-zinc-900 hover:text-white"
				onclick={() => pushWarningToast('TODO longer text', 'This function is WIP not wokring correctly')}>
				<div class="h-4 w-4">
					<PollIcon />
				</div>
				Poll
			</button>
			<button
				class="flex cursor-pointer items-center gap-2 rounded-full border border-dashed px-3 py-1 text-xs text-neutral-300 transition-all duration-200 hover:bg-zinc-900 hover:text-white"
				onclick={() => pushErrorToast('TODO', 'This function is WIP')}>
				<div class="h-4 w-4">
					<GameIcon />
				</div>
				Game
			</button>
			<button
				class="flex cursor-pointer items-center gap-2 rounded-full border border-dashed px-3 py-1 text-xs text-neutral-300 transition-all duration-200 hover:bg-zinc-900 hover:text-white"
				onclick={trrigetAttachment}>
				<div class="h-4 w-4">
					<FileIcon />
				</div>
				Attachment
			</button>
		</div>
	</div>

	<!-- Emoji Keyboard -->
	{#if isEmojiKeyboardVisible}
		<div class="transfrom absolute -top-1 right-5 h-80 w-80 -translate-y-full">
			<EmojiKeyboard onselect={insertEmoji} close={closeEmojiKeyboard} />
		</div>
	{/if}
</div>

<style>
	.color {
		background-color: var(--accent-color);
	}
</style>
