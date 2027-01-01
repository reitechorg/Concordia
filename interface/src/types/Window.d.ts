import type { RsaIdentity } from '@concordia/core/schema/rsaIdentitySchema';
import type { UpdateState } from '@concordia/core/types/UpdateState';
import type { WebsocketMessage } from '@concordia/core/types/WebsocketMessage';

declare global {
	interface Window {
		rsa: {
			create: (keyId: string) => Promise<{ dsaPublic: string; kemPublic: string }>;
			getPublic: (keyId: string) => string;
			sign: (payload: string, keyId: string) => Promise<string>;
			delete: (keyId: string) => void;
			export: (identities: RsaIdentity[], password: string) => string;
			import: (content: string, password: string) => RsaIdentity[];
		};

		ws: {
			closeAll: () => void;
			connect: (server: string, token: string) => WebSocket;
			message: (callback: (msg: WebsocketMessage) => void) => void;
		};

		dl: {
			open: (callback: (link: string) => void) => void;
		};

		update: {
			getState: () => Promise<UpdateState>;
			onState: (callback: (state: UpdateState) => void) => void;
			install: () => Promise<void>;
		};

		notifications: {
			notify: (title: string, body: string) => void;
			forceNotify: (title: string, body: string) => void;
		};

		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		Capacitor: any;
	}
}
