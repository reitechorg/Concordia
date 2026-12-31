import { registerPlugin } from '@capacitor/core';

export interface SocketEvent {
	url: string;
}

export interface storeCapacitor {
	set(options: { key: string; value: string }): Promise<void>;
	get(options: { key: string }): Promise<{ value: string }>;
}

const storeCapacitor = registerPlugin<storeCapacitor>('store');

export default storeCapacitor;
