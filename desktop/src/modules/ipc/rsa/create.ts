import { generateKeyPairSync } from 'node:crypto';
import storage from '../../../utils/storage.js';
import { logInfo } from '../../../utils/logger.js';

export default function CreateRSAKeys(keyId: string) {
	const { publicKey: KEMPublic, privateKey: KEMPrivate } = generateKeyPairSync('ml-kem-1024');
	const { publicKey: DSAPublic, privateKey: DSAPrivate } = generateKeyPairSync('ml-dsa-87');

	const keys = {
		kem: {
			public: KEMPublic.export({
				type: 'spki',
				format: 'pem',
			}),
			private: KEMPrivate.export({
				type: 'pkcs8',
				format: 'pem',
			}),
		},
		dsa: {
			public: DSAPublic.export({
				type: 'spki',
				format: 'pem',
			}),
			private: DSAPrivate.export({
				type: 'pkcs8',
				format: 'pem',
			}),
		},
	};

	// Save pub and private keys
	storage.set(`identity-${keyId}`, keys);

	logInfo(`Saved new identity ${keyId}`);

	const result = {
		dsaPublic: keys.dsa.public,
		kemPublic: keys.kem.public,
	};

	return result;
}
