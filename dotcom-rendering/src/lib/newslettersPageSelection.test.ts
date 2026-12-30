import { act, renderHook } from '@testing-library/react';
import {
	clearSelection,
	isNewsletterSelected,
	setSelectionLocked,
	toggleNewsletter,
	useIsNewsletterSelected,
	useIsSelectionLocked,
	useSelectedNewsletters,
} from './newslettersPageSelection';

const firstEdition = {
	identityName: 'morning-briefing',
	name: 'First Edition',
};
const saturdayEdition = {
	identityName: 'saturday-edition',
	name: 'Saturday Edition',
	illustrationSquare: 'https://media.guim.co.uk/saturday.jpg',
};

describe('newslettersPageSelection', () => {
	afterEach(() => {
		act(clearSelection);
	});

	it('starts with nothing selected', () => {
		const { result } = renderHook(useSelectedNewsletters);

		expect(result.current).toEqual([]);
		expect(isNewsletterSelected(firstEdition.identityName)).toBe(false);
	});

	it('adds newsletters in the order they are selected', () => {
		const { result } = renderHook(useSelectedNewsletters);

		act(() => toggleNewsletter(saturdayEdition));
		act(() => toggleNewsletter(firstEdition));

		expect(result.current).toEqual([saturdayEdition, firstEdition]);
	});

	it('deselects a newsletter that is already selected', () => {
		const { result } = renderHook(useSelectedNewsletters);

		act(() => toggleNewsletter(firstEdition));
		act(() => toggleNewsletter(saturdayEdition));
		act(() => toggleNewsletter(firstEdition));

		expect(result.current).toEqual([saturdayEdition]);
	});

	it('clears every selected newsletter', () => {
		const { result } = renderHook(useSelectedNewsletters);

		act(() => toggleNewsletter(firstEdition));
		act(() => toggleNewsletter(saturdayEdition));
		act(clearSelection);

		expect(result.current).toEqual([]);
	});

	it('ignores toggles while locked, but can still be cleared', () => {
		const { result } = renderHook(useSelectedNewsletters);
		const { result: isLocked } = renderHook(useIsSelectionLocked);

		act(() => toggleNewsletter(firstEdition));
		act(() => setSelectionLocked(true));
		act(() => toggleNewsletter(saturdayEdition));
		act(() => toggleNewsletter(firstEdition));

		expect(isLocked.current).toBe(true);
		expect(result.current).toEqual([firstEdition]);

		act(clearSelection);

		expect(result.current).toEqual([]);

		act(() => setSelectionLocked(false));
		act(() => toggleNewsletter(saturdayEdition));

		expect(isLocked.current).toBe(false);
		expect(result.current).toEqual([saturdayEdition]);
	});

	it('tells each card whether its newsletter is selected', () => {
		const { result: firstSelected } = renderHook(() =>
			useIsNewsletterSelected(firstEdition.identityName),
		);
		const { result: saturdaySelected } = renderHook(() =>
			useIsNewsletterSelected(saturdayEdition.identityName),
		);

		act(() => toggleNewsletter(firstEdition));

		expect(firstSelected.current).toBe(true);
		expect(saturdaySelected.current).toBe(false);
	});
});
