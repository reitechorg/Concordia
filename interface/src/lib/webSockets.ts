import { serverList } from '../components/servers-ui/getServers.svelte';
import { activeChannel, activeServer, messages, deleteChannel, PENDING_PREFIX, pushChannel, pushMessage } from '../components/store.svelte';
import type { WebsocketMessage } from '../../../core/types/WebsocketMessage';
import { logError, logInfo } from './logger';
import type { Server } from '@concordia/core/schema/serverSchema';
import { notifications, ws } from './ipc';

export default function initWebSockets() {
	const servers: Server[] = [];

	serverList.servers.forEach(server => {
		if (!servers.some(s => s.serverUrl === server.serverUrl)) servers.push(server);
	});

	servers.forEach(server => {
		const clearUrl = server.serverUrl.replace('http://', 'ws://').replace('https://', 'wss://');
		void createWebsocket(clearUrl, server.token);
	});
}

export function createWebsocket(server: string, token: string) {
	return ws.connect(server, token);
}

const handleWebsocketMessage = (data: WebsocketMessage) => {
	try {
		switch (data.type) {
			case 'newMessage': {
				const { message, nonce } = data.data;
				if (activeChannel.channelId === data.data.message.channelId) {
					logInfo('[WS] Got new message');

					// Already loaded over HTTP
					if (messages.messages.some(m => m.id === message.id)) return;

					// Check if message is ours, replace the placeholder if yes
					const index = messages.messages.findIndex(m =>
						nonce !== undefined
							? m.id === nonce
							: // Older servers and clients don't use the nonce
								m.id.startsWith(PENDING_PREFIX) && m.authorId === message.authorId && m.text === message.text,
					);

					if (index !== -1) {
						messages.messages[index] = message;
						return;
					}

					pushMessage(message);
				}

				if (!serverList.servers.find(s => message.authorId === s.identityId)) {
					notifications.notify(`Message from ${message.author?.name ?? 'Unknown'}`, message.text ?? '---');
				}
				break;
			}
			case 'newAttachment': {
				const { message } = data.data;
				if (activeChannel.channelId === message.channelId) {
					logInfo('[WS] Got new message');
					pushMessage(data.data.message);
				}

				if (!serverList.servers.find(s => message.authorId === s.identityId)) {
					notifications.notify(`Message from ${message.author?.name ?? 'Unknown'}`, message.text ?? '---');
				}
				break;
			}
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

void ws.message(handleWebsocketMessage);
