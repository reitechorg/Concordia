import storage from '../../../utils/storage.js';

export function GetPublicRSA(keyId: string) {
	// Save pub and private keys
	const data = storage.get(`identity-${keyId}`);

	return data.public;
}
