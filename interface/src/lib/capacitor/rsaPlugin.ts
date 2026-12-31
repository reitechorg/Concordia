import { registerPlugin } from '@capacitor/core';
import type { RsaIdentity } from '@concordia/core/schema/rsaIdentitySchema';

export interface rsaCapacitor {
	create: (options: { keyId: string }) => Promise<{ dsaPublic: string; kemPublic: string }>;
	getPublic: (options: { keyId: string }) => Promise<string>;
	sign: (options: { payload: string; keyId: string }) => Promise<{ signature: string }>;
	delete: (options: { keyId: string }) => Promise<void>;
	export: (options: { identities: RsaIdentity[]; password: string }) => Promise<string>;
	import: (options: { content: string; password: string }) => Promise<{ identities: RsaIdentity[] }>;
}

const rsaCapacitor = registerPlugin<rsaCapacitor>('rsa');

export default rsaCapacitor;
