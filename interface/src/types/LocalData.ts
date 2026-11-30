import type { Server } from '@concordia/core/schema/serverSchema';
import type { Component } from 'svelte';

export type LocalData = {
	servers: Server[];
};

export type Toast = {
	title: string;
	description?: string;
	icon: Component;
	level: 'INFO' | 'WARN' | 'ERROR';
};
