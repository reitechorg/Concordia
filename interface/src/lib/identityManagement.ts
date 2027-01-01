import { createId } from '@paralleldrive/cuid2';
import type { RsaIdentity, RsaIdentityUserDefaults } from '@concordia/core/schema/rsaIdentitySchema';
import { rsa } from './ipc';

// RSA key fuctions
const generateRsaKeyPair = async (keyId: string) => {
	return await rsa.create(keyId);
};

export const signWithRsaKey = async (payload: string, keyId: string) => {
	return await rsa.sign(payload, keyId);
};

const deleteRsaKeyPair = (keyId: string) => {
	return rsa.delete(keyId);
};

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
	void deleteRsaKeyPair(identityId);
}

export async function createIdentity(defaultUserProperties: RsaIdentityUserDefaults) {
	const identityId = createId();
	const publicKey = await generateRsaKeyPair(identityId);
	const identity = {
		id: identityId,
		user: defaultUserProperties,
		publicKeys: publicKey,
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

export function mergeIdentities(imported: RsaIdentity[]) {
	const existing = listIdentities();
	const importedIds = new Set(imported.map(i => i.id));

	const merged = imported.map(identity => {
		const local = existing.find(i => i.id === identity.id);
		return {
			...identity,
			user: {
				...identity.user,
				// Keep the local picture if the import doesn't include one
				profilePictureUrl: identity.user.profilePictureUrl ?? local?.user.profilePictureUrl,
			},
		};
	});

	saveIdentities([...existing.filter(i => !importedIds.has(i.id)), ...merged]);
}
