import Fastify, { HTTPMethods } from 'fastify';
import { FastifyRequest } from 'fastify';
import Authenticate from '../middlewares/authenticate.js';

const authenticatedPathRegistrator =
	(fastify: Fastify.FastifyInstance, method: HTTPMethods) =>
	(
		url: string,
		handler: (req: FastifyRequest, res: Fastify.FastifyReply) => void | Promise<void>,
	) => {
		fastify.route({
			method,
			url,
			handler,
			preHandler: Authenticate,
		});
	};
export default authenticatedPathRegistrator;
