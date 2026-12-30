import { useSyncExternalStore } from 'react';

/**
 * What the sign-up tray needs to show a selected newsletter.
 */
export type SelectedNewsletter = {
	identityName: string;
	name: string;
	illustrationSquare?: string;
};

type Listener = () => void;

/**
 * The selected newsletters, in the order they were selected. The cards and
 * tray are separate islands, so they share this store instead of React state.
 */
let selection: readonly SelectedNewsletter[] = [];
/** Locked while a sign-up request is in flight */
let isLocked = false;
const listeners = new Set<Listener>();

const notify = () => {
	for (const listener of listeners) listener();
};

/** Never changes, so the server and first client render agree. */
const emptySelection: readonly SelectedNewsletter[] = [];

const setSelection = (next: readonly SelectedNewsletter[]) => {
	selection = next;
	notify();
};

const subscribe = (listener: Listener) => {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
};

const getSnapshot = () => selection;
const getServerSnapshot = () => emptySelection;

export const isNewsletterSelected = (identityName: string): boolean =>
	selection.some((newsletter) => newsletter.identityName === identityName);

/**
 * Selects the newsletter, or deselects it if it was already selected.
 * Does nothing while the selection is locked.
 */
export const toggleNewsletter = (newsletter: SelectedNewsletter): void => {
	if (isLocked) return;
	setSelection(
		isNewsletterSelected(newsletter.identityName)
			? selection.filter(
					({ identityName }) =>
						identityName !== newsletter.identityName,
				)
			: [...selection, newsletter],
	);
};

/**
 * Stops the cards changing the selection, so it can't change while a
 * sign-up request for it is in flight.
 */
export const setSelectionLocked = (locked: boolean): void => {
	if (locked === isLocked) return;
	isLocked = locked;
	notify();
};

/** Clears the selection, even when it's locked */
export const clearSelection = (): void => {
	if (selection.length > 0) setSelection(emptySelection);
};

export const useSelectedNewsletters = (): readonly SelectedNewsletter[] =>
	useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

export const useIsSelectionLocked = (): boolean =>
	useSyncExternalStore(
		subscribe,
		() => isLocked,
		() => false,
	);

export const useIsNewsletterSelected = (identityName: string): boolean =>
	useSyncExternalStore(
		subscribe,
		() => isNewsletterSelected(identityName),
		() => false,
	);
