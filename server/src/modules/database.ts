import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '@concordia/core/types/prisma';
import dotenv from 'dotenv';
dotenv.config();

function parseMysqlConnectionString(conn: string) {
	// Ensure URL has a scheme so the URL parser can handle it
	const normalized = conn.startsWith('mysql://') ? conn : 'mysql://' + conn;

	const regexp = /\/\/([^:/?#]+)(?::(.+))?@([^:/?#]+)(?::(\d+))?\/([^/?#]+)/;

	const data = regexp.exec(normalized);

	if (!data) throw new Error('Invalid DATABASE_URL!');

	return {
		user: data[1],
		password: data[2],
		host: data[3],
		port: parseInt(data[4]),
		database: data[5],
	};
}

// Prisma you're so shit at times...
const adapter = new PrismaMariaDb({
	...parseMysqlConnectionString(process.env.DATABASE_URL!),
});

// I have no idea where to even start giving this types
const db = new PrismaClient({ adapter }).$extends({
	result: {
		file: {
			url: {
				needs: { id: true },
				compute(file: { id: string }) {
					return `${process.env.URL}/files/${file.id}`;
				},
			},
		},
	},
	query: {
		$allModels: {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			async $allOperations({ args, query }: { args: any; query: any }) {
				// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
				const result = await query(args);
				// eslint-disable-next-line @typescript-eslint/no-unsafe-return
				return convertBytesToStrings(result);
			},
		},
	},
});

function convertBytesToStrings<T>(obj: T): T | string {
	if (obj === null || obj === undefined) return obj;

	if (obj instanceof Date) {
		return obj;
	}

	if (obj instanceof Uint8Array) {
		return Buffer.from(obj).toString('utf-8');
	}

	return obj;
}

export default db;
