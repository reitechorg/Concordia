import type { WebsocketMessage } from '@concordia/core/types/WebsocketMessage';
import type { RsaIdentity } from '@concordia/core/schema/rsaIdentitySchema';
import wsCapacitor from './capacitor/wsPlugin';
import rsaCapacitor from './capacitor/rsaPlugin';

const OS = window.ws !== undefined ? 'Electron' : 'Capacitor';

export const ws = {
	closeAll: () => {
		return OS === 'Electron' ? window.ws.closeAll() : wsCapacitor.closeAll();
	},
	connect: (server: string, token: string) => {
		return OS === 'Electron' ? window.ws.connect(server, token) : wsCapacitor.connect({ server, token });
	},
	message: (callback: (msg: WebsocketMessage) => void) => {
		return OS === 'Electron' ? window.ws.message(callback) : wsCapacitor.addListener({ event: 'message', callback });
	},
};

export const dl = {
	open: (callback: (link: string) => void) => {
		return OS === 'Electron' ? window.dl.open(callback) : null;
	},
};

export const rsa = {
	create: (keyId: string) => {
		console.log(OS);

		return OS === 'Electron' ? window.rsa.create(keyId) : rsaCapacitor.create({ keyId });
	},
	getPublic: (keyId: string) => {
		return OS === 'Electron' ? window.rsa.getPublic(keyId) : rsaCapacitor.getPublic({ keyId });
	},
	sign: (payload: string, keyId: string) => {
		return OS === 'Electron' ? window.rsa.sign(payload, keyId) : rsaCapacitor.sign({ payload, keyId }).then(s => s.signature);
	},
	delete: (keyId: string) => {
		return OS === 'Electron' ? window.rsa.delete(keyId) : rsaCapacitor.delete({ keyId });
	},
	export: (identities: RsaIdentity[], password: string) => {
		return OS === 'Electron' ? window.rsa.export(identities, password) : rsaCapacitor.export({ identities, password });
	},
	import: (content: string, password: string) => {
		return OS === 'Electron' ? window.rsa.import(content, password) : rsaCapacitor.import({ content, password });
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
