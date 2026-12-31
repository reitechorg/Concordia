import { registerPlugin } from '@capacitor/core';
import type { PluginListenerHandle } from '@capacitor/core';

export interface SocketEvent {
	url: string;
}

export interface wsCapacitor {
	connect(options: { url: string; token: string }): Promise<void>;
	closeAll(): Promise<void>;

	addListener(event: 'connected' | 'closed', callback: (data: SocketEvent) => void): Promise<PluginListenerHandle>;
	addListener(event: 'message', callback: (data: { message: string }) => void): Promise<PluginListenerHandle>;
	addListener(event: 'error', callback: (data: SocketEvent & { error?: string }) => void): Promise<PluginListenerHandle>;
}

const wsCapacitor = registerPlugin<wsCapacitor>('ws');

export default wsCapacitor;
