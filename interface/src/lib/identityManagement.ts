import { createId } from '@paralleldrive/cuid2';
import type {
	RsaIdentity,
	RsaIdentityUserDefaults,
} from '@concordia/core/schema/rsaIdentitySchema';

// RSA key fuctions
const generateRsaKeyPair = (keyId: string) => {
	return window.rsa.create(keyId);
};

export const signWithRsaKey = (payload: string, keyId: string) => {
	return window.rsa.sign(payload, keyId);
};

// const getPublicRsaKey = (keyId: string) => {
// 	return window.rsa.getPublic(keyId);
// };

const deleteRsaKeyPair = (keyId: string) => {
	return window.rsa.delete(keyId);
};

// const listRsaKeyIds = () => {
//	throw new Error('Not implemented'); // TODO: Replace with Electrons API
//	// const result = await invoke<string[]>('list_rsa_keys');
//};

// Identity functions
export function saveIdentities(identities: RsaIdentity[]) {
	localStorage.setItem('identities', JSON.stringify(identities));
}

export function listIdentities() {
	try {
		const dataFromStorage = localStorage.getItem('identities') || '[]';
		const identities = JSON.parse(dataFromStorage) as RsaIdentity[];
		return identities;
	} catch (e) {
		console.error(e);
		return [];
	}
}

export function getIdentity(identityId: string) {
	const identities = listIdentities();
	const identity = identities.find(identity => identity.id === identityId);
	return identity;
}

export function deleteIdentity(identityId: string) {
	const identities = listIdentities();
	const newIdentities = identities.filter(identity => identity.id !== identityId);
	saveIdentities(newIdentities);
	deleteRsaKeyPair(identityId);
}

export function createIdentity(defaultUserProperties: RsaIdentityUserDefaults) {
	const identityId = createId();
	const publicKey = generateRsaKeyPair(identityId);
	const identity = {
		id: identityId,
		user: defaultUserProperties,
		publicKey,
	};

	const identities = listIdentities();
	identities.push(identity);
	saveIdentities(identities);
	return identity;
}

export function setIdentityPicture(identityId: string, newPfp: string) {
	const identities = listIdentities();
	const index = identities.findIndex(identity => identity.id == identityId);
	if (index == -1) return;
	identities[index].user.profilePictureUrl = newPfp;
	saveIdentities(identities);
}
