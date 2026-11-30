import { act, render } from '@testing-library/react';
import { adPlaceholderClass } from './AdPlaceholder.apps';
import { AdPortals } from './AdPortals.island';

const mockInsertAdverts = jest.fn<Promise<void>, [unknown]>(() =>
	Promise.resolve(),
);
const mockUpdateAdverts = jest.fn<Promise<void>, [unknown]>(() =>
	Promise.resolve(),
);

jest.mock('../lib/bridgetApi', () => ({
	getUserClient: () => ({ isPremium: () => Promise.resolve(false) }),
	getCommercialClient: () => ({
		insertAdverts: mockInsertAdverts,
		updateAdverts: mockUpdateAdverts,
	}),
}));

jest.mock('../lib/useMatchMedia', () => ({
	useMatchMedia: () => false,
}));

/** The y position every ad slot reports via `getBoundingClientRect` */
let slotY = 1000;

const sentYs = (mock: jest.Mock) =>
	mock.mock.calls.map(
		([slots]) => (slots as Array<{ rect: { y: number } }>)[0]?.rect.y,
	);

const advanceFrames = async (count: number) => {
	for (let i = 0; i < count; i++) {
		await act(() => jest.advanceTimersByTimeAsync(16));
	}
};

const scrollAndStop = async () => {
	document.dispatchEvent(new Event('scroll'));
	// Debounce for the end of scrolling
	await act(() => jest.advanceTimersByTimeAsync(100));
};

describe('AdPortals', () => {
	beforeEach(() => {
		jest.useFakeTimers();
		slotY = 1000;
		mockInsertAdverts.mockClear();
		mockUpdateAdverts.mockClear();

		Object.defineProperty(document, 'scrollingElement', {
			value: document.documentElement,
			configurable: true,
		});
		window.ResizeObserver = jest.fn(() => ({
			observe: jest.fn(),
			unobserve: jest.fn(),
			disconnect: jest.fn(),
		}));
		jest.spyOn(
			HTMLElement.prototype,
			'getBoundingClientRect',
		).mockImplementation(
			() =>
				({
					top: slotY,
					left: 0,
					width: 300,
					height: 250,
				}) as DOMRect,
		);

		document.body.innerHTML = `<div class="${adPlaceholderClass}" id="ad-1"></div>`;
	});

	afterEach(() => {
		jest.useRealTimers();
		jest.restoreAllMocks();
	});

	const setUp = async () => {
		render(<AdPortals />);
		// Premium check renders the ad slots
		await act(() => Promise.resolve());
		// Deferred insertion
		await act(() => jest.advanceTimersByTimeAsync(1000));
		expect(sentYs(mockInsertAdverts)).toEqual([1000]);
		// Let the post-insertion check settle
		await advanceFrames(20);
	};

	it('waits for ad slots to stop moving before updating the native layer', async () => {
		await setUp();

		await scrollAndStop();
		// e.g. an interactive's 500ms fade-in transition moving the ad slot
		for (const y of [980, 950, 920, 905, 900]) {
			slotY = y;
			await advanceFrames(6);
		}
		expect(mockUpdateAdverts).not.toHaveBeenCalled();

		await advanceFrames(20);
		expect(sentYs(mockUpdateAdverts)).toEqual([900]);
	});

	it('re-sends unchanged positions after scrolling, so the native layer can recover from a missed update', async () => {
		await setUp();
		expect(mockUpdateAdverts).not.toHaveBeenCalled();

		await scrollAndStop();
		await advanceFrames(20);

		expect(sentYs(mockUpdateAdverts)).toEqual([1000]);
	});

	it('updates when a transition ends without the user scrolling', async () => {
		await setUp();

		slotY = 1100;
		document.body.dispatchEvent(
			new Event('transitionend', { bubbles: true }),
		);
		await advanceFrames(20);

		expect(sentYs(mockUpdateAdverts)).toEqual([1100]);
	});
});
