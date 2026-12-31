import type { Component } from 'svelte';

export type Action = {
	title: string;
	onclick: () => void;
	guard?: () => boolean;
	dangerous: boolean;
	icon: Component;
};
