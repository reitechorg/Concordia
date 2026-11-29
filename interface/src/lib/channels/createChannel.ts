import apiRequest from '#lib/apiRequest.js';
import type { Server } from '@concordia/core/schema/serverSchema';

export async function createChannel(name: string, description: string, server: Server) {
	await apiRequest(
		'POST',
		`${server.serverUrl}/channels`,
		{
			title: name,
			description: description,
		},
		server.token,
	);
}
