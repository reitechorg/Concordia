import { FastifyReply } from 'fastify';
import db from '../modules/database.js';
import { RequestWithUser } from '../types/RequestWithUser.js';
import { logWarn } from '../lib/logger.js';

const fuckOff = (res: FastifyReply, reason: string) => {
	logWarn(`[Auth] Unauthorized request: ${reason}`);
	res.code(401).send({ error: 'Unauthorized' });
};

export default async function Authenticate(req: RequestWithUser, res: FastifyReply) {
	const AccessToken = req.headers.authorization;

	if (!AccessToken) return fuckOff(res, 'Missing access token');

	const user = await db.user.findFirst({
		where: {
			tokens: {
				some: { token: AccessToken },
			},
		},
		omit: { password: true },
		include: {
			roles: { include: { permissions: true } },
		},
	});

	if (!user) return fuckOff(res, 'Invalid access token');

	req.user = user;
}

export async function ValidToken(token: string) {
	console.log(token);

	if (!token) return false;

	const user = await db.user.findFirst({
		where: {
			tokens: {
				some: { token: token },
			},
		},
		omit: { password: true },
		include: {
			roles: { include: { permissions: true } },
		},
	});

	if (!user) return false;
	return true;
}
