import type { RsaIdentity } from '@concordia/core/schema/rsaIdentitySchema';
import { contextBridge, ipcRenderer } from 'electron';
import type { UpdateState } from '@concordia/core/types/UpdateState';

contextBridge.exposeInMainWorld('versions', {
	node: () => process.versions.node,
	chrome: () => process.versions.chrome,
	electron: () => process.versions.electron,
});

contextBridge.exposeInMainWorld('rsa', {
	create: (keyId: string) => ipcRenderer.invoke('rsa:create', keyId),
	getPublic: (keyId: string) => ipcRenderer.invoke('rsa:getPublic', keyId),
	sign: (payload: string, keyId: string) => ipcRenderer.invoke('rsa:sign', payload, keyId),
	delete: (keyId: string) => ipcRenderer.send('rsa:delete', keyId),
	export: (identities: RsaIdentity[], password: string) => ipcRenderer.invoke('rsa:export', identities, password),
	import: (content: string, password: string) => ipcRenderer.invoke('rsa:import', content, password),
});

contextBridge.exposeInMainWorld('ws', {
	connect: (server: string, token: string) => ipcRenderer.invoke('ws:connect', server, token),
	closeAll: () => ipcRenderer.send('ws:closeAll'),
	message: (callback: (value: string) => void) =>
		ipcRenderer.on('ws:message', (_event, value: string) => {
			callback(value);
		}),
});

contextBridge.exposeInMainWorld('dl', {
	open: (callback: (link: string) => void) =>
		ipcRenderer.on('dl:open', (_event, value: string) => {
			callback(value);
		}),
});

contextBridge.exposeInMainWorld('update', {
	getState: () => ipcRenderer.invoke('update:getState'),
	onState: (callback: (state: UpdateState) => void) => {
		ipcRenderer.on('update:state', (_event, state: UpdateState) => callback(state));
	},
	install: () => ipcRenderer.invoke('update:install'),
});

contextBridge.exposeInMainWorld('notifications', {
	notify: (title: string, body: string) => ipcRenderer.send('notifications:notify', title, body),
	forceNotify: (title: string, body: string) => ipcRenderer.send('notifications:forceNotify', title, body),
});
