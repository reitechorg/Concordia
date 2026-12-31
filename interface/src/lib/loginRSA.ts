import type { ApiLogin } from '@concordia/core/api/ApiLogin';
import type { RsaIdentity } from '@concordia/core/schema/rsaIdentitySchema';
import apiRequest from './apiRequest';
import { signWithRsaKey } from './identityManagement';
import { HttpMethod } from '@concordia/core/schema/httpMethodSchema';
import { LoginState, type ApiInit } from '@concordia/core/api/ApiInit';

type LoginData = {
	challenge: string;
	challengeId: string;
};

export default async function loginRSA(identity: RsaIdentity, serverUrl: string) {
	const data = await init(serverUrl, identity.id);

	if (typeof data === 'boolean') return data;

	switch (data.action) {
		case LoginState.LOGIN:
			return await login(serverUrl, identity, data);
		case LoginState.REGISTER:
			return await register(serverUrl, identity);
		case LoginState.PASSWORD:
			return 'password';
	}
}

async function register(serverUrl: string, identity: RsaIdentity) {
	try {
		const data = await apiRequest<ApiLogin>(HttpMethod.POST, `${serverUrl}/auth/register`, {
			publicKey: identity.publicKeys.dsaPublic,
			cuid: identity.id,
			username: identity.user.username,
			profileUrl: identity.user.profilePictureUrl,
		});

		return data;
	} catch (e) {
		console.error(e);
		return false;
	}
}

async function login(serverUrl: string, identity: RsaIdentity, loginData: LoginData) {
	try {
		const signedChallenge = await signWithRsaKey(loginData.challenge, identity.id);
		const data = await apiRequest<ApiLogin>(HttpMethod.POST, `${serverUrl}/auth/login`, {
			cuid: identity.id,
			challengeId: loginData.challengeId,
			signedChallenge: signedChallenge,
		});
		return data;
	} catch (e) {
		console.error(e);
		return false;
	}
}

async function init(serverUrl: string, cuid: string) {
	try {
		const data = await apiRequest<ApiInit>(HttpMethod.POST, `${serverUrl}/auth/init`, { cuid: cuid });
		return data;
	} catch (e) {
		console.error(e);
		return false;
	}
}
