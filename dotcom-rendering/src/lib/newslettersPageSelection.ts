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
 * The newsletters a reader has selected on the redesigned All Newsletters
 * page, in the order they were selected.
 *
 * Every topic section's cards and the sign-up tray are separate islands, so
 * they can't share React state. This module is bundled once, so they share
 * this store instead.
 */
let selection: readonly SelectedNewsletter[] = [];
const listeners = new Set<Listener>();

/** Never changes, so the server and first client render agree. */
const emptySelection: readonly SelectedNewsletter[] = [];

const setSelection = (next: readonly SelectedNewsletter[]) => {
	selection = next;
	for (const listener of listeners) listener();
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

/** Selects the newsletter, or deselects it if it was already selected. */
export const toggleNewsletter = (newsletter: SelectedNewsletter): void => {
	setSelection(
		isNewsletterSelected(newsletter.identityName)
			? selection.filter(
					({ identityName }) =>
						identityName !== newsletter.identityName,
				)
			: [...selection, newsletter],
	);
};

export const clearSelection = (): void => {
	if (selection.length > 0) setSelection(emptySelection);
};

export const useSelectedNewsletters = (): readonly SelectedNewsletter[] =>
	useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

export const useIsNewsletterSelected = (identityName: string): boolean =>
	useSyncExternalStore(
		subscribe,
		() => isNewsletterSelected(identityName),
		() => false,
	);
