import { FastifyReply } from 'fastify';
import db from '../../modules/database.js';
import { RequestWithUser } from '../../types/RequestWithUser.js';
import { logInfo } from '../../lib/logger.js';
import hasPermission from '../../lib/hasPermission.js';
import { Permissions } from '@concordia/core/generated/enums';

export default async function ApiDeleteMessage(req: RequestWithUser, res: FastifyReply) {
	const { channelId, messageId } = req.params as { channelId: string; messageId: string };

	let result;
	if (hasPermission(req.user!, Permissions.MESSAGE_DELETE)) {
		const { count } = await db.message.deleteMany({
			where: {
				id: messageId,
				channelId: channelId,
			},
		});
		result = count;
	} else {
		const { count } = await db.message.deleteMany({
			where: {
				id: messageId,
				channelId: channelId,
				authorId: req.user!.id,
			},
		});
		result = count;
	}

	if (result > 0)
		await db.file.deleteMany({
			where: {
				messageId: messageId,
			},
		});

	// TODO delete files from disc <3

	if (result < 1) return res.status(404).send('Message not found'); // Return 404 if channel not found

	logInfo(`[DeleteMessage] Deleted message ${messageId} in channel ${channelId} by ${req.user!.name}`); // Log the deletion

	return res.status(200).send('ok');
}
