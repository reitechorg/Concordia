import crypto from 'node:crypto';
import storage from '../../../utils/storage.js';
import type { RsaIdentity, StoredIdentity } from '@concordia/core/schema/rsaIdentitySchema';

export function ExportRSA(identities: RsaIdentity[], password: string) {
	const algorithm = 'aes-256-gcm';

	const exportIdentities = identities.map(({ publicKeys: _publicKey, ...identity }) => ({
		...identity,
		...(storage.get(`identity-${identity.id}`) as StoredIdentity),
	}));

	const salt = crypto.randomBytes(16);
	const iv = crypto.randomBytes(12);

	const key = crypto.scryptSync(password, salt, 32);

	const cipher = crypto.createCipheriv(algorithm, key, iv);

	const encrypted = Buffer.concat([cipher.update(JSON.stringify(exportIdentities)), cipher.final()]);

	const authTag = cipher.getAuthTag();

	return Buffer.concat([salt, iv, authTag, encrypted]).toString('base64');
}
