import apiRequest from '#lib/apiRequest.js';
import { logInfo } from '#lib/logger.js';
import type { ApiUser } from '@concordia/core/api/ApiUser';
import { HttpMethod } from '@concordia/core/schema/httpMethodSchema';
import type { Server } from '@concordia/core/schema/serverSchema';
import { pushErrorToast } from '../../components/store.svelte';

export async function sendPfpUpdate(server: Server) {
	const pfp = server.identity?.user.profilePictureUrl;

	const result = await apiRequest<ApiUser>(HttpMethod.POST, `${server.serverUrl}/user`, { profileUrl: pfp }, server.token);
	if (typeof result === 'boolean') {
		pushErrorToast('PFP update failed', 'Failed updating profile picture');
		throw new Error('Failed updating pfp');
	}

	logInfo(`Sucesfully updated pfp at ${server.serverUrl}`);
	return;
}
