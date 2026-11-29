import { FastifyReply, FastifyRequest } from 'fastify';
import fs from 'node:fs';
import { getServerIcon } from '../../lib/serverIcon.js';
import path from 'path';
import { ServerDataJson } from '@concordia/core/schema/serverDataJsonSchema';

export default function ApiStatus(req: FastifyRequest, res: FastifyReply) {
	let ServerData: ServerDataJson = {
		lastUpdate: 0,
	};

	if (process.env.AUTO_UPDATE !== 'false')
		ServerData = JSON.parse(
			fs
				.readFileSync(path.join(process.env.FILE_PATH!, 'server', '.serverdata.json'))
				.toString(),
		) as ServerDataJson;

	res.send({
		version: ServerData?.version ?? 'not_supported',
		iconUrl: getServerIcon(),
		name: process.env.SERVER_NAME,
		description: process.env.DESCRIPTION,
	});
}
