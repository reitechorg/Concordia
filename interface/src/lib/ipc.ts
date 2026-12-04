import type { WebsocketMessage } from '@concordia/core/types/WebsocketMessage';
import type { RsaIdentity } from '@concordia/core/schema/rsaIdentitySchema';

const OS = window.ws !== undefined ? 'Electron' : 'Capacitor';

export const ws = {
	closeAll: () => {
		return OS === 'Electron' ? window.ws.closeAll() : null;
		// TODO implement
	},
	connect: (server: string, token: string) => {
		return OS === 'Electron' ? window.ws.connect(server, token) : window.Capacitor.Plugins.ws.connect(server, token);
	},
	message: (callback: (msg: WebsocketMessage) => void) => {
		return OS === 'Electron' ? window.ws.message(callback) : null;
		// TODO implement
	},
};

export const dl = {
	open: (callback: (link: string) => void) => {
		return OS === 'Electron' ? window.dl.open(callback) : null;
	},
};

export const rsa = {
	create: (keyId: string) => {
		return OS === 'Electron' ? window.rsa.create(keyId) : null;
	},
	getPublic: (keyId: string) => {
		return OS === 'Electron' ? window.rsa.getPublic(keyId) : null;
	},
	sign: (payload: string, keyId: string) => {
		return OS === 'Electron' ? window.rsa.sign(payload, keyId) : null;
	},
	delete: (keyId: string) => {
		return OS === 'Electron' ? window.rsa.delete(keyId) : null;
	},
	export: (identities: RsaIdentity[], password: string) => {
		return OS === 'Electron' ? window.rsa.export(identities, password) : null;
	},
	import: (content: string, password: string) => {
		return OS === 'Electron' ? window.rsa.import(content, password) : null;
	},
};

export const update = {
	available: (callback: () => void) => {
		return OS === 'Electron' ? window.update.available(callback) : null;
	},
	install: () => {
		return OS === 'Electron' ? window.update.install() : null;
	},
};

export const notifications = {
	notify: (title: string, body: string) => {
		return OS === 'Electron' ? window.notifications.notify(title, body) : null;
	},
	forceNotify: (title: string, body: string) => {
		return OS === 'Electron' ? window.notifications.forceNotify(title, body) : null;
	},
};
