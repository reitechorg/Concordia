import { getIdentity } from '#lib/identityManagement.js';
import type { Server } from '@concordia/core/schema/serverSchema';

const serverList: { servers: Server[] } = $state({ servers: [] });

function loadServers() {
	const loadedServers = JSON.parse(localStorage.getItem('servers') || '[]') as Server[];
	loadedServers.forEach(server => {
		server.identity = getIdentity(server.identityId)!;
	});
	serverList.servers = loadedServers;
}

const initServerListStorage = () => {
	loadServers();
	$effect(() => {
		localStorage.setItem('servers', JSON.stringify(serverList.servers));
	});
};

export { serverList, initServerListStorage };
