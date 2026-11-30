import { FastifyReply } from 'fastify';
import db from '../../modules/database.js';
import hasPermission from '../../lib/hasPermission.js';
import { RequestWithUser } from '../../types/RequestWithUser.js';
import { Permissions } from '@concordia/core/generated/enums';
import unauthorized from '../../lib/noPermission.js';
import { logInfo } from '../../lib/logger.js';

export default async function ApiUnassignRole(req: RequestWithUser, res: FastifyReply) {
	if (req.user === undefined || !hasPermission(req.user, Permissions.ROLE_ASSIGN)) return unauthorized(res);

	const { roleId, userId } = req.params as { roleId: string; userId: string };

	try {
		const role = await db.user.update({
			where: {
				id: userId,
			},
			data: {
				roles: {
					disconnect: {
						title: roleId,
					},
				},
			},
			include: {
				roles: { include: { permissions: true } },
			},
		});

		logInfo(`[UnassignRole] Unassigned role ${roleId}`);

		res.status(200).send(role);
	} catch {
		return res.status(500).send({ error: `Error unassigning role ${roleId}` });
	}
}
