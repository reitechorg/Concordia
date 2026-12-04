import crypto from 'node:crypto';
import storage from '../../../utils/storage.js';
import { rsaIdentitySchema, type ExportedIdentitySchema, type RsaIdentity } from '@concordia/core/schema/rsaIdentitySchema';

export function ImportRSA(content: string, password: string): RsaIdentity[] {
	const data = Buffer.from(content, 'base64');
	const algorithm = 'aes-256-gcm';

	const salt = data.subarray(0, 16);
	const iv = data.subarray(16, 28);
	const authTag = data.subarray(28, 44);
	const encrypted = data.subarray(44);

	const key = crypto.scryptSync(password, salt, 32);

	const decipher = crypto.createDecipheriv(algorithm, key, iv);
	decipher.setAuthTag(authTag);

	// Decrypt
	const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf-8');

	const identities = JSON.parse(decrypted) as ExportedIdentitySchema[];

	identities.forEach(identity => {
		storage.set(`identity-${identity.id}`, {
			dsa: {
				public: identity.dsa.public,
				private: identity.dsa.private,
			},
			kem: {
				public: identity.kem.public,
				private: identity.kem.private,
			},
		});
	});

	return identities.map(identity => {
		return rsaIdentitySchema.parse(identity);
	});
}
