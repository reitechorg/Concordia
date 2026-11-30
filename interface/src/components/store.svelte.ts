// TODO: Replace with electron version

// import { LazyStore } from "@tauri-apps/plugin-store";
import type { Message } from '@concordia/core/schema/messageSchema';
import type { Channel } from '@concordia/core/schema/channelSchema';
import type { Toast } from '../types/LocalData';
import type { Component } from 'svelte';
import ErrorIcon from './icons/ErrorIcon.svelte';
import InfoIcon from './icons/InfoIcon.svelte';
import WarnIcon from './icons/WarnIcon.svelte';
// import { LazyStore } from "@tauri-apps/plugin-store";
// import type { Message } from "../types/Message";

// const store = new LazyStore("settings.json", { autoSave: true });

// export type ChannelMessages = {
// 	channelId: string;
// 	messages: Message[];
// };

// export const messages: { messages: ChannelMessages[] } = $state({ messages: [] });

// export const getChannelMessages = async (channelId: string) => {
// 	const storedMessages = (await store.get(channelId)) as Message[];

// 	messages.messages.push({ channelId, messages: storedMessages });

// 	return storedMessages;
// };

// export const addChannelMessage = async (channelId: string, message: Message) => {
// 	const messages: Message[] = (await store.get(channelId)) || [];
// 	messages.push(message);
// 	store.set(channelId, messages);
// 	return messages;
// };

// export const setChannelMessages = async (channelId: string, messages: Message[]) => {
// 	store.set(channelId, messages);
// };

export const activeServer = $state({ serverId: 0, serverURL: '' });
export const activeChannel = $state({ channelId: '' });
export const messages: { messages: Message[] } = $state({ messages: [] });
export const channels: { channels: Channel[] } = $state({ channels: [] });
export const toasts: { toasts: Toast[] } = $state({ toasts: [] });

export function pushMessage(message: Message) {
	messages.messages.push(message);
	// eslint-disable-next-line no-self-assign
	messages.messages = messages.messages; // force update
}

export function pushChannel(channel: Channel) {
	channels.channels.push(channel);
	// eslint-disable-next-line no-self-assign
	channels.channels = channels.channels; // force update
}

export function deleteChannel(channelId: string) {
	channels.channels = channels.channels.filter(c => c.id !== channelId);

	if (activeChannel.channelId === channelId) activeChannel.channelId = 'none';
}

export function pushToast(title: string, description: string, icon: Component, level: 'INFO' | 'WARN' | 'ERROR') {
	toasts.toasts.push({ title, description, icon, level });
}

export function pushInfoToast(title: string, description: string) {
	pushToast(title, description, InfoIcon, 'INFO');
}

export function pushWarningToast(title: string, description: string) {
	pushToast(title, description, WarnIcon, 'WARN');
}

export function pushErrorToast(title: string, description: string) {
	pushToast(title, description, ErrorIcon, 'ERROR');
}
