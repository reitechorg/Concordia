import { FastifyReply } from 'fastify';
import db from '../../modules/database.js';
import hasPermission from '../../lib/hasPermission.js';
import { Permissions } from '@concordia/core/generated/enums';
import { RequestWithUser } from '../../types/RequestWithUser.js';
import unauthorized from '../../lib/noPermission.js';
import { logInfo } from '../../lib/logger.js';

export default async function ApiDeleteRole(req: RequestWithUser, res: FastifyReply) {
	if (req.user === undefined || !hasPermission(req.user, Permissions.ROLE_DELETE)) return unauthorized(res);

	const { roleId } = req.params as { roleId: string };
	if (!roleId || roleId == ':roleId') return res.status(400).send('Malformed request');

	try {
		await db.role.delete({
			where: {
				title: roleId,
			},
		});
		logInfo(`[DeleteRole] Deleted role ${roleId}`);

		res.status(200).send('Deleted role');
	} catch {
		return res.status(500).send({ error: 'Error deleting role' });
	}
}
