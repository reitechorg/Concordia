import { serverList } from '../components/servers-ui/getServers.svelte';
import { activeChannel, activeServer, messages, deleteChannel, pushChannel, pushMessage } from '../components/store.svelte';
import type { WebsocketMessage } from '../../../core/types/WebsocketMessage';
import { logError, logInfo } from './logger';
import type { Server } from '@concordia/core/schema/serverSchema';

export default function initWebSockets() {
	const servers: Server[] = [];

	serverList.servers.forEach(server => {
		if (!servers.some(s => s.serverUrl === server.serverUrl)) servers.push(server);
	});

	servers.forEach(server => {
		const clearUrl = server.serverUrl.replace('http://', 'ws://').replace('https://', 'wss://');
		createWebsocket(clearUrl, server.token);
	});
}

export function createWebsocket(server: string, token: string) {
	return window.ws.connect(server, token);
}

const handleWebsocketMessage = (data: WebsocketMessage) => {
	try {
		switch (data.type) {
			case 'newMessage':
				if (activeChannel.channelId === data.data.message.channelId) {
					logInfo('[WS] Got new message');

					// Check if message is ours, replace if yes
					if (data.serverURL === activeServer.serverURL) {
						const index = messages.messages.findIndex(
							m => m.authorId === data.data.message.authorId && m.text === data.data.message.text,
						);

						if (index === -1) return;

						messages.messages[index] = data.data.message;
						return;
					}

					pushMessage(data.data.message);
					window.notifications.notify(
						`Message from ${data.data.message.author?.name ?? 'Unknown'}`,
						data.data.message.text ?? '---',
					);
				}
				break;
			case 'newAttachment':
				if (activeChannel.channelId === data.data.message.channelId) {
					logInfo('[WS] Got new message');
					pushMessage(data.data.message);
					window.notifications.notify(
						`Message from ${data.data.message.author?.name ?? 'Unknown'}`,
						data.data.message.text ?? '---',
					);
				}
				break;
			case 'newChannel':
				if (activeServer.serverURL === data.serverURL) {
					logInfo('[WS] Got new channel');
					pushChannel(data.data.channel);
				}
				break;
			case 'deletedChannel':
				if (activeServer.serverURL === data.serverURL) {
					deleteChannel(data.data.channelId);
				}
				break;
		}
	} catch (e) {
		logError('[WS] Got non JSON message', e);
		return;
	}
};

window.ws.message(handleWebsocketMessage);
