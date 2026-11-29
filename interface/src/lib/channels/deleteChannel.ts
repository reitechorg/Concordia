import apiRequest from '#lib/apiRequest.js';
import { HttpMethod } from '@concordia/core/schema/httpMethodSchema';
import type { Server } from '@concordia/core/schema/serverSchema';

export async function deleteChannel(id: string, server: Server) {
	await apiRequest(
		HttpMethod.DELETE,
		`${server.serverUrl}/channels/${id}`,
		undefined,
		server.token,
	);
}
