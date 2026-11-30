import apiRequest from '#lib/apiRequest.js';
import { HttpMethod } from '@concordia/core/schema/httpMethodSchema';
import type { Server } from '@concordia/core/schema/serverSchema';

export async function createChannel(name: string, description: string, server: Server) {
	await apiRequest(
		HttpMethod.POST,
		`${server.serverUrl}/channels`,
		{
			title: name,
			description: description,
		},
		server.token,
	);
}
