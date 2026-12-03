import type { Component } from 'svelte';

export type Action = {
	title: string;
	onclick: (_target?: HTMLElement) => void;
	guard?: (_target?: HTMLElement) => boolean;
	dangerous: boolean;
	icon: Component;
};
