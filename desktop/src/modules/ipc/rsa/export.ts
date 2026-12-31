import crypto from 'node:crypto';
import storage from '../../../utils/storage.js';
import type { RsaIdentity, StoredIdentity } from '@concordia/core/schema/rsaIdentitySchema';
import zlib from 'node:zlib';

export type ExportedIdentity = {
	id: string;
	username: string;
	description: string;
	kem: string;
	dsa: string;
};

export const EXPORT_VERSION = 1;

export function ExportRSA(identities: RsaIdentity[], password: string) {
	const exported = identities.map(({ id, user }): ExportedIdentity => {
		const stored = storage.get(`identity-${id}`) as StoredIdentity | undefined;
		if (!stored) throw new Error(`Missing keys for identity ${id}`);

		return {
			id,
			username: user.username,
			description: user.description,
			kem: toSeed(stored.kem.private),
			dsa: toSeed(stored.dsa.private),
		};
	});

	const compressed = zlib.deflateRawSync(JSON.stringify(exported));

	const salt = crypto.randomBytes(16);
	const iv = crypto.randomBytes(12);
	const key = crypto.scryptSync(password, salt, 32);

	const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
	const encrypted = Buffer.concat([cipher.update(compressed), cipher.final()]);

	// version (1) | salt (16) | iv (12) | authTag (16) | encrypted
	return Buffer.concat([Buffer.from([EXPORT_VERSION]), salt, iv, cipher.getAuthTag(), encrypted]).toString('base64');
}

function toSeed(privatePem: string) {
	return crypto.createPrivateKey(privatePem).export({ format: 'raw-seed' }).toString('base64');
}
