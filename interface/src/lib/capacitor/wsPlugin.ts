import { registerPlugin } from '@capacitor/core';
import type { PluginListenerHandle } from '@capacitor/core';
import type { WebsocketMessage } from '@concordia/core/types/WebsocketMessage';

export interface SocketEvent {
	url: string;
}

export interface wsCapacitor {
	connect(server: string, token: string): Promise<void>;
	closeAll(): Promise<void>;

	addListener(event: 'connected' | 'closed', callback: (data: SocketEvent) => void): Promise<PluginListenerHandle>;
	addListener(event: 'message', callback: (data: WebsocketMessage) => void): Promise<PluginListenerHandle>;
	addListener(event: 'error', callback: (data: string) => void): Promise<PluginListenerHandle>;
}

const wsCapacitor = registerPlugin<wsCapacitor>('ws');

export default wsCapacitor;
