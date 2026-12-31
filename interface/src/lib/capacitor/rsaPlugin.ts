import { registerPlugin } from '@capacitor/core';
import type { RsaIdentity } from '@concordia/core/schema/rsaIdentitySchema';

export interface rsaCapacitor {
	create: (options: { keyId: string }) => Promise<{ dsaPublic: string; kemPublic: string }>;
	getPublic: (keyId: string) => Promise<string>;
	sign: (payload: string, keyId: string) => Promise<string>;
	delete: (keyId: string) => Promise<void>;
	export: (identities: RsaIdentity[], password: string) => Promise<string>;
	import: (content: string, password: string) => Promise<RsaIdentity[]>;
}

const rsaCapacitor = registerPlugin<rsaCapacitor>('rsa');

export default rsaCapacitor;
