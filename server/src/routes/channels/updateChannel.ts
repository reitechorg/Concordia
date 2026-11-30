import { FastifyReply } from 'fastify';
import db from '../../modules/database.js';
import { Permission, Permissions } from '@concordia/core/generated/client';
import { RequestWithUser } from '../../types/RequestWithUser.js';
import hasPermission from '../../lib/hasPermission.js';
import { logInfo } from '../../lib/logger.js';
import unauthorized from '../../lib/noPermission.js';

export default async function ApiUpdateChannel(req: RequestWithUser, res: FastifyReply) {
	const { channelId } = req.params as { channelId: string };

	const { title, description } = req.body as {
		title?: string;
		description?: string;
		permissions: Permission[];
	};

	let updatedChannel;

	if (req.user === undefined) return unauthorized(res);

	if (hasPermission(req.user, Permissions.CHANNEL_UPDATE)) {
		try {
			if (title) {
				updatedChannel = await db.channel.update({
					where: { id: channelId },
					data: { title },
				});
			}
			if (description) {
				updatedChannel = await db.channel.update({
					where: { id: channelId },
					data: { description },
				});
			}
		} catch {
			return res.status(500).send({ error: 'Error updating channel' });
		}
	} else {
		return res.status(403).send({ error: 'You do not have permission to update this channel' });
	}

	logInfo(`[UpdateChannel] Updated channel ${channelId} by ${req.user.name}`);

	return res.status(200).send(updatedChannel);
}
