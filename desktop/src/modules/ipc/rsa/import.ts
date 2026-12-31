import crypto from 'node:crypto';
import storage from '../../../utils/storage.js';
import { rsaIdentitySchema, type RsaIdentity } from '@concordia/core/schema/rsaIdentitySchema';
import zlib from 'node:zlib';
import { EXPORT_VERSION, type ExportedIdentity } from './export.js';

export function ImportRSA(content: string, password: string): RsaIdentity[] {
	const data = Buffer.from(content, 'base64');
	if (data[0] !== EXPORT_VERSION) throw new Error('Unsupported identity export');

	const salt = data.subarray(1, 17);
	const iv = data.subarray(17, 29);
	const authTag = data.subarray(29, 45);
	const encrypted = data.subarray(45);

	const key = crypto.scryptSync(password, salt, 32);

	const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv, { authTagLength: 16 });
	decipher.setAuthTag(authTag);

	// Throws if the password is wrong or the data was changed
	const compressed = Buffer.concat([decipher.update(encrypted), decipher.final()]);
	const exported = JSON.parse(zlib.inflateRawSync(compressed).toString('utf-8')) as ExportedIdentity[];

	// Rebuild everything first, so a bad entry doesn't leave a half-finished import
	const restored = exported.map(({ id, username, description, ...seeds }) => {
		const kem = fromSeed(seeds.kem, 'ml-kem-1024');
		const dsa = fromSeed(seeds.dsa, 'ml-dsa-87');

		const identity = rsaIdentitySchema.parse({
			id,
			user: { username, description },
			publicKeys: { dsaPublic: dsa.public, kemPublic: kem.public },
		});

		return { identity, keys: { kem, dsa } };
	});

	restored.forEach(({ identity, keys }) => storage.set(`identity-${identity.id}`, keys));

	return restored.map(({ identity }) => identity);
}

function fromSeed(seed: string, type: 'ml-kem-1024' | 'ml-dsa-87') {
	const key = crypto.createPrivateKey({ key: Buffer.from(seed, 'base64'), format: 'raw-seed', asymmetricKeyType: type });
	return {
		public: crypto.createPublicKey(key).export({ type: 'spki', format: 'pem' }).toString(),
		private: key.export({ type: 'pkcs8', format: 'pem' }).toString(),
	};
}
