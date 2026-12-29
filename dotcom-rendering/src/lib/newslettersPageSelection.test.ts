import { act, renderHook } from '@testing-library/react';
import {
	clearSelection,
	isNewsletterSelected,
	toggleNewsletter,
	useIsNewsletterSelected,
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
