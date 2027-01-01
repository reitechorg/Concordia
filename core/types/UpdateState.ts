export type UpdateState =
	| { status: 'idle' }
	| { status: 'available'; version: string; error?: string }
	| { status: 'downloading'; version: string; percent: number }
	| { status: 'installing'; version: string };
