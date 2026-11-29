import type { Server } from '@concordia/core/schema/serverSchema';

export type LocalData = {
	servers: Server[];
};

export type Toast = {
	title: string;
	description?: string;
	icon: any;
	level: 'INFO' | 'WARN' | 'ERROR';
};
