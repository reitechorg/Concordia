import { logError } from '#lib/logger.js';
import type { Server } from '@concordia/core/schema/serverSchema';
import type { Channel } from '@concordia/core/schema/channelSchema';

export async function getChannels(server: Server) {
	let channels;
	try {
		const response = await fetch(`${server.serverUrl}/channels`, {
			headers: {
				Authorization: server.token,
			},
		});

		if (response.status !== 200) {
			console.error('[ERROR] Failed to fetch channel data');
			return [];
		}
		const data = (await response.json()) as Channel[];

		channels = data;
	} catch (e) {
		logError(`Failed to get channels for ${server.serverUrl}`, e);
		return [];
	}

	return channels;
}

// export const getChannelsCached = cached(getChannels, 'channels');
