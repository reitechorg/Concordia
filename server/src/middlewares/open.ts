import { FastifyReply, FastifyRequest, HookHandlerDoneFunction } from 'fastify';

import { logInfo } from '../lib/logger.js';
import { ValidToken } from './authenticate.js';

const teapot = (res: FastifyReply) => {
	logInfo('I am a teapot');
	res.status(418).send("I'm a teapot."); // 🫖
};

const cookiejar = (res: FastifyReply) => {
	logInfo('I am a cookiejar');
	res.status(410).send("I'm a cookiejar."); // 🫖
};

export default async function OpenCheck(req: FastifyRequest, res: FastifyReply) {
	if (await ValidToken(req.headers.authorization ?? '')) return;

	if (process.env.OPEN === 'tea') return teapot(res);
	if (process.env.OPEN === 'cookie') return cookiejar(res);
	if (process.env.OPEN === 'true') return;
	res.status(401).send('This API is closed.');
}
