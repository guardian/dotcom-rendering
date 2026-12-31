import '@testing-library/jest-dom';
import {
	act,
	fireEvent,
	render,
	screen,
	waitFor,
} from '@testing-library/react';
import { getAuthStatus, subscribeToAuthStateChange } from '../lib/identity';
import type { PuzzlesLayoutType } from '../types/puzzlesPage';
import {
	enrichLayoutWithProgress,
	puzzleCardCadence,
	PuzzlesDirectoryProgress,
	puzzleTypeForCard,
} from './PuzzlesDirectoryProgress.island';

jest.mock('../lib/identity', () => ({
	getAuthStatus: jest.fn(),
	subscribeToAuthStateChange: jest.fn(),
}));

const mockedGetAuthStatus = jest.mocked(getAuthStatus);
const mockedSubscribeToAuthStateChange = jest.mocked(
	subscribeToAuthStateChange,
);

const layout: PuzzlesLayoutType = {
	containers: [
		{
			id: 'crosswords',
			title: 'Crosswords',
			variant: 'standard',
			content: {
				items: [
					[
						{
							id: 'quick',
							title: 'Quick',
							type: 'crossword',
							set: 'quick',
							cardVariant: 'primary',
							cadence: 'Today',
							setter: 'Server setter',
						},
					],
				],
				nestedContainers: [],
			},
		},
	],
};

describe('PuzzlesDirectoryProgress', () => {
	const pageConfig = window.guardian.config
		.page as typeof window.guardian.config.page & { ajaxUrl?: string };
	const originalAjaxUrl = pageConfig.ajaxUrl;

	beforeEach(() => {
		pageConfig.ajaxUrl = '';
		mockedSubscribeToAuthStateChange.mockReturnValue(jest.fn());
	});

	afterEach(() => {
		pageConfig.ajaxUrl = originalAjaxUrl;
		Reflect.deleteProperty(global, 'fetch');
		jest.clearAllMocks();
	});

	it('maps card types and enriches duplicate cards without mutating the input', () => {
		const original = layout.containers[0]!.content.items[0]![0]!;
		expect(puzzleTypeForCard(original)).toBe('CROSSWORD_QUICK');

		const enriched = enrichLayoutWithProgress(
			layout,
			[
				{
					puzzleType: 'CROSSWORD_QUICK',
					publishDate: '2026-08-03T00:00:00Z',
					progress: 100,
					setterName: ' API setter ',
					gameUrl: 'https://www.theguardian.com/crosswords/quick/123',
				},
			],
			new Date('2026-08-04T12:00:00Z'),
		);
		const enrichedItem = enriched.containers[0]!.content.items[0]![0]!;

		expect(enrichedItem).toMatchObject({
			cadence: 'Mon 3 Aug',
			progress: 100,
			setter: 'API setter',
			url: 'https://www.theguardian.com/crosswords/quick/123',
		});
		expect(original).toMatchObject({
			setter: 'Server setter',
		});
		expect(original).not.toHaveProperty('progress');
	});

	it('preserves a Genius article URL supplied by the API', () => {
		const geniusLayout = JSON.parse(
			JSON.stringify(layout),
		) as PuzzlesLayoutType;
		geniusLayout.containers[0]!.content.items[0]![0]!.set = 'genius';
		const gameUrl = '/crosswords/2026/oct/05/genius-crossword-no-280';
		const enriched = enrichLayoutWithProgress(geniusLayout, [
			{
				puzzleType: 'CROSSWORD_GENIUS',
				publishDate: '2026-10-05',
				progress: 0,
				gameUrl,
			},
		]);
		expect(enriched.containers[0]!.content.items[0]![0]!.url).toBe(gameUrl);
	});

	it.each([
		['Mini', 'mini', 'CROSSWORD_MINI', '295', 'mini-crossword'],
		['Maxi', 'maxi', 'CROSSWORD_MAXI', '1', 'maxi'],
		['Weekend', 'weekend', 'CROSSWORD_WEEKEND', '821', 'weekend-crossword'],
	])(
		'preserves the API route for %s crossword URLs',
		(title, set, puzzleType, number, apiPath) => {
			const quick = layout.containers[0]!.content.items[0]![0]!;
			const crosswordLayout: PuzzlesLayoutType = {
				containers: [
					{
						...layout.containers[0]!,
						content: {
							items: [
								[
									{
										...quick,
										id: set,
										title,
										set,
									},
								],
							],
							nestedContainers: [],
						},
					},
				],
			};

			const enriched = enrichLayoutWithProgress(crosswordLayout, [
				{
					puzzleType,
					publishDate: '2026-10-08T00:00:00Z',
					progress: 0,
					gameUrl: `/crosswords/${apiPath}/${number}`,
				},
			]);

			expect(enriched.containers[0]!.content.items[0]![0]!.url).toBe(
				`/crosswords/${apiPath}/${number}`,
			);
		},
	);

	it('uses Today for the current London date and formats older publication dates', () => {
		expect(
			puzzleCardCadence(
				'2026-08-03T00:00:00Z',
				new Date('2026-08-03T12:00:00Z'),
			),
		).toBe('Today');
		expect(
			puzzleCardCadence(
				'2026-08-03T00:00:00Z',
				new Date('2026-08-04T12:00:00Z'),
			),
		).toBe('Mon 3 Aug');
	});

	it('uses Puzzles API dates for daily and weekly crossword cards', () => {
		const quick = layout.containers[0]!.content.items[0]![0]!;
		const weeklyLayout: PuzzlesLayoutType = {
			containers: [
				{
					...layout.containers[0]!,
					content: {
						items: [
							[
								{ ...quick, cadence: undefined },
								{
									...quick,
									id: 'weekend',
									title: 'Weekend',
									set: 'weekend',
									cadence: undefined,
								},
							],
						],
						nestedContainers: [],
					},
				},
			],
		};

		const enriched = enrichLayoutWithProgress(
			weeklyLayout,
			[
				{
					puzzleType: 'CROSSWORD_QUICK',
					publishDate: '2026-10-02T00:00:00Z',
					progress: 0,
				},
				{
					puzzleType: 'CROSSWORD_WEEKEND',
					publishDate: '2026-09-26T00:00:00Z',
					progress: 0,
				},
			],
			new Date('2026-10-02T12:00:00Z'),
		);

		expect(
			enriched.containers[0]!.content.items[0]!.map(
				(item) => item.cadence,
			),
		).toEqual(['Today', 'Sat 26 Sep']);
	});

	it('uses the Puzzles API publication date for internal iframe routes', () => {
		const quick = layout.containers[0]!.content.items[0]![0]!;
		const iframeLayout: PuzzlesLayoutType = {
			containers: [
				{
					...layout.containers[0]!,
					content: {
						items: [
							[
								{
									...quick,
									id: 'sudoku-easy',
									type: 'sudoku',
									set: 'easy',
									slug: 'logic-puzzles/sudoku-easy',
									variant: 'iframe-page',
									date: undefined,
								},
							],
						],
						nestedContainers: [],
					},
				},
			],
		};

		const enriched = enrichLayoutWithProgress(iframeLayout, [
			{
				puzzleType: 'SUDOKU_EASY',
				publishDate: '2026-09-30T00:00:00Z',
				progress: 0,
				gameUrl:
					'https://tg.amuselabs.com/guardian/date-picker?id=latest',
			},
		]);

		expect(enriched.containers[0]!.content.items[0]![0]!.date).toBe(
			'2026-09-30',
		);
	});

	it('refreshes the Played tick after returning to the hub from the browser cache', async () => {
		mockedGetAuthStatus.mockResolvedValue({
			kind: 'SignedIn',
			accessToken: { accessToken: 'access-token' },
			idToken: {},
		} as never);
		const item = {
			puzzleType: 'CROSSWORD_QUICK',
			publishDate: '2026-11-05T00:00:00Z',
			progress: 0,
			gameStatus: 'not-started',
		};
		const fetchMock = jest
			.fn()
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({ results: [item] }),
			})
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					results: [
						{ ...item, progress: 100, gameStatus: 'completed' },
					],
				}),
			});
		Object.defineProperty(global, 'fetch', {
			configurable: true,
			value: fetchMock,
		});
		render(<PuzzlesDirectoryProgress layout={layout} renderAds={false} />);
		await act(async () => undefined);
		expect(fetchMock).toHaveBeenCalledTimes(1);
		expect(screen.queryByText('Played')).not.toBeInTheDocument();

		fireEvent(
			window,
			new PageTransitionEvent('pageshow', { persisted: true }),
		);

		await screen.findByText('Played');
		expect(fetchMock).toHaveBeenCalledTimes(2);
		expect(fetchMock).toHaveBeenLastCalledWith(
			'/puzzles-and-games/progress',
			expect.objectContaining({ cache: 'no-store' }),
		);
	});

	it('always requests progress and omits Authorization when signed out', async () => {
		mockedGetAuthStatus.mockResolvedValue({ kind: 'SignedOut' });
		const fetchMock = jest.fn().mockResolvedValue({
			ok: true,
			json: async () => ({ results: [] }),
		});
		Object.defineProperty(global, 'fetch', {
			configurable: true,
			value: fetchMock,
		});

		render(<PuzzlesDirectoryProgress layout={layout} renderAds={false} />);

		await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
		expect(fetchMock).toHaveBeenCalledWith('/puzzles-and-games/progress', {
			cache: 'no-store',
			credentials: 'same-origin',
			headers: { Accept: 'application/json' },
		});
	});

	it.each([
		'',
		'https://api.nextgen.guardianapps.co.uk',
		'//api.nextgen.guardianapps.co.uk',
		'https://services.code.dev-guardianapps.co.uk',
	])(
		'loads authenticated progress via ajaxUrl=%s and renders it',
		async (ajaxUrl) => {
			pageConfig.ajaxUrl = ajaxUrl;
			mockedGetAuthStatus.mockResolvedValue({
				kind: 'SignedIn',
				accessToken: { accessToken: 'access-token' },
				idToken: {},
			} as never);
			const fetchMock = jest.fn().mockResolvedValue({
				ok: true,
				json: async () => ({
					results: [
						{
							puzzleType: 'CROSSWORD_QUICK',
							publishDate: '2020-08-03T00:00:00Z',
							progress: 100,
							gameStatus: 'completed',
							setterName: 'API setter',
							gameUrl: '/crosswords/quick/123',
						},
					],
				}),
			});
			Object.defineProperty(global, 'fetch', {
				configurable: true,
				value: fetchMock,
			});

			render(
				<PuzzlesDirectoryProgress layout={layout} renderAds={false} />,
			);

			await screen.findByText('By: API setter');
			const card = screen.getByRole('link', { name: /Quick crossword/ });
			expect(card).toHaveAttribute('href', '/crosswords/quick/123');
			expect(card).toHaveAttribute(
				'data-link-name',
				'puzzles | group-0 | card-@1 | card-quick | puzzleTypeL1:word | puzzleTypeL2:crossword | puzzleTypeL3:quick_crossword',
			);
			expect(card.closest('[data-component]')).toHaveAttribute(
				'data-component',
				'puzzles-hub:crosswords',
			);
			expect(screen.getByText('Mon 3 Aug')).toBeInTheDocument();
			expect(screen.getByText('Played')).toBeInTheDocument();
			expect(fetchMock).toHaveBeenCalledWith(
				`${ajaxUrl}/puzzles-and-games/progress`,
				expect.objectContaining({
					headers: {
						Accept: 'application/json',
						Authorization: 'Bearer access-token',
					},
				}),
			);
		},
	);
});
