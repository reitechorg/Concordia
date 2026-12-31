import { getContext, setContext, type Component } from 'svelte';

export enum ModalType {
	Large = 'Large',
	Sidebar = 'Sidebar',
	Dialog = 'Dialog',
}

/** Props every modal receives. R is what the modal resolves with. */
export interface ModalProps<R = void> {
	close: (result?: R) => void;
}

type ResultOf<P> = P extends ModalProps<infer R> ? R : never;
type OwnProps<P> = Omit<P, 'close'>;

interface ModalEntry {
	id: number;
	// Each modal has different props; open() checks them against the component
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	component: Component<any>;
	props: Record<string, unknown>;
	close: () => void;
}

const contextKey = 'modal-ctx';

export class ModalManager {
	stack = $state.raw<ModalEntry[]>([]);
	#nextId = 0;

	/** Resolves with the modal's result, or undefined when dismissed. */
	open<P extends ModalProps<never>>(
		component: Component<P>,
		...[props]: object extends OwnProps<P> ? [props?: OwnProps<P>] : [props: OwnProps<P>]
	): Promise<ResultOf<P> | undefined> {
		const id = this.#nextId++;

		return new Promise(resolve => {
			const close = (result?: ResultOf<P>) => {
				if (!this.stack.some(modal => modal.id === id)) return;

				this.stack = this.stack.filter(modal => modal.id !== id);
				resolve(result);
			};

			this.stack = [...this.stack, { id, component, props: props ?? {}, close }];
		});
	}

	closeAll() {
		for (const modal of this.stack) modal.close();
	}
}

export function initModals(): ModalManager {
	return setContext(contextKey, new ModalManager());
}

/** Call during component init, not inside an event handler. */
export function useModals(): ModalManager {
	return getContext(contextKey);
}

// Special predefined modals
