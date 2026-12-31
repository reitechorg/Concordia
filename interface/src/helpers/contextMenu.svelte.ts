import { getContext, setContext } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import type { Action } from '../types/Action';

export interface ContextMenuCtx {
	actions: Action[];
	visible: boolean;
	x: number;
	y: number;
}

const contextKey = 'context-menu-ctx';

export function initContextMenu(state: ContextMenuCtx) {
	setContext(contextKey, state);
}

function getContextMenu(): ContextMenuCtx {
	return getContext(contextKey);
}

export function contextMenu(actions: Action[]): Attachment<HTMLElement> {
	const ctx = getContextMenu();

	const oncontextmenu = (event: PointerEvent) => {
		event.preventDefault();
		event.stopPropagation();

		ctx.actions = actions;
		ctx.x = event.clientX;
		ctx.y = event.clientY;
		ctx.visible = true;
	};

	return element => {
		element.addEventListener('contextmenu', oncontextmenu);
		return () => {
			element.removeEventListener('contextmenu', oncontextmenu);
		};
	};
}
