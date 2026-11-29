import apiRequest from '#lib/apiRequest.js';
import type { Server } from '@concordia/core/schema/serverSchema';

export async function deleteChannel(id: string, server: Server) {
	await apiRequest('DELETE', `${server.serverUrl}/channels/${id}`, undefined, server.token);
}
