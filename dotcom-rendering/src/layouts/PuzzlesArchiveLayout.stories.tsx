import { css, Global } from '@emotion/react';
import { breakpoints, palette } from '@guardian/source/foundations';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import MockDate from 'mockdate';
import { mocked, spyOn, within } from 'storybook/test';
import { puzzlesBranding } from '../../fixtures/manual/puzzlesBranding';
import { createPuzzlesPage } from '../../fixtures/manual/puzzlesPage';
import { getAuthStatus, type SignedIn } from '../lib/identity';
import {
	puzzlesHubV3Experiment,
	puzzlesHubV3Participation,
} from '../lib/puzzlesHubVersionExperiment';
import { useIsSignedIn } from '../lib/useAuthStatus';
import { extractNAV } from '../model/extract-nav';
import type { PuzzlesArchive } from '../types/puzzlesPage';
import { PuzzlesArchiveLayout } from './PuzzlesArchiveLayout';

const puzzles = ['Quick', 'Mini', 'Cryptic', 'Quick cryptic', 'Quiptic'].map(
	(title) => {
		const id = title.toLowerCase().replace(' ', '-');
		return {
			id,
			title,
			puzzleType: id.toUpperCase(),
			slug: `crosswords/${id}`,
			set: id,
			path: `/puzzles-and-games/crosswords/${id}/archive`,
			startDate:
				id === 'mini'
					? '2025-12-17'
					: id === 'quick-cryptic'
						? '2024-04-06'
						: id === 'quiptic'
							? '1999-11-23'
							: '1999-06-24',
		};
	},
);
const mini = puzzles[1]!;

const archive: PuzzlesArchive = {
	category: 'crosswords',
	title: 'Crosswords',
	description: 'Choose a crossword from our archive.',
	selectedPuzzle: mini,
	puzzles,
	year: 2026,
	month: 8,
	items: Array.from({ length: 26 }, (_, index) => {
		const day = String(index + 1).padStart(2, '0');
		return {
			puzzleType: mini.puzzleType,
			date: `2026-08-${day}`,
			isWithinFreeWindow: index + 1 >= 20,
			hasPremiumEntitlement: false,
			progress: [15, 21, 24, 25].includes(index + 1)
				? 100
				: index + 1 === 11
					? 50
					: 0,
			setterName: 'Setter name',
			url: `/crosswords/mini/2026-08-${day}`,
		};
	}),
	hasError: false,
	moreFrom: [
		{
			id: 'sudoku-easy',
			title: 'Sudoku easy',
			type: 'sudoku',
			set: 'easy',
			cardVariant: 'compact',
			cadence: 'Daily',
			url: '/puzzles-and-games/logic-puzzles/sudoku-easy',
		},
		{
			id: 'word-wheel',
			title: 'Word wheel',
			type: 'word-wheel',
			set: 'all',
			cardVariant: 'compact',
			cadence: 'Daily',
			url: '/puzzles-and-games/word-wheel',
		},
		{
			id: 'wordiply',
			title: 'Wordiply',
			type: 'wordiply',
			set: 'all',
			cardVariant: 'compact',
			cadence: 'Daily',
			url: '/puzzles-and-games/wordiply',
		},
	],
};

const config = {
	...createPuzzlesPage().config,
	edition: 'INT' as const,
	serverSideABTests: {
		...puzzlesHubV3Participation(puzzlesHubV3Experiment.variant),
	},
};
const puzzlesPage = createPuzzlesPage({ archive, config });

const meta = {
	title: 'Layouts/Puzzles Archive',
	beforeEach: ({ args }) => {
		const previousDate = Date.now();
		MockDate.set('2026-11-30T12:00:00Z');
		mocked(getAuthStatus).mockResolvedValue({ kind: 'SignedOut' });
		const originalFetch = globalThis.fetch;
		const fetchSpy = spyOn(globalThis, 'fetch').mockImplementation(
			(input, init) => {
				const url =
					input instanceof Request ? input.url : input.toString();
				const match = /\/archive-data\/([^/]+)\/(\d+)\/(\d+)/.exec(url);
				const current = args.puzzlesPage.archive;
				if (match && current) {
					const year = Number(match[2]);
					const month = Number(match[3]);
					const selectedPuzzle =
						current.puzzles.find(
							(puzzle) =>
								puzzle.id === decodeURIComponent(match[1]!),
						) ?? current.selectedPuzzle;
					return Promise.resolve(
						new Response(
							JSON.stringify({
								...current,
								selectedPuzzle,
								year,
								month,
								items: current.items.filter((item) =>
									item.date.startsWith(
										`${year}-${String(month).padStart(2, '0')}`,
									),
								),
								recentItems:
									current.recentItems ??
									current.items.slice(-3).reverse(),
							}),
							{
								status: 200,
								headers: { 'Content-Type': 'application/json' },
							},
						),
					);
				}
				return originalFetch(input, init);
			},
		);
		return () => {
			fetchSpy.mockRestore();
			MockDate.set(previousDate);
		};
	},
	component: PuzzlesArchiveLayout,
	args: {
		puzzlesPage,
		NAV: extractNAV(puzzlesPage.nav),
	},
	decorators: [
		(Story) => (
			<>
				{/* Without commercial JS the right slot has no height, so reserve an MPU. */}
				<Global
					styles={css`
						#dfp-ad--right {
							min-height: 250px;
							background: ${palette.neutral[93]};
						}
					`}
				/>
				<Story />
			</>
		),
	],
} satisfies Meta<typeof PuzzlesArchiveLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Chromatic does not support `viewports` and `modes` on the same story, so
 * the viewports live on the light stories and the dark stories use modes.
 */
const lightParameters = {
	chromatic: {
		viewports: [
			breakpoints.mobile,
			breakpoints.mobileMedium,
			breakpoints.tablet,
			breakpoints.desktop,
			breakpoints.wide,
		],
	},
};

const darkParameters = {
	chromatic: {
		modes: {
			'dark mobileMedium': {
				globalColourScheme: 'dark',
				viewport: breakpoints.mobileMedium,
			},
			'dark desktop': {
				globalColourScheme: 'dark',
				viewport: breakpoints.desktop,
			},
		},
	},
};

export const WithAds = {
	parameters: lightParameters,
} satisfies Story;

export const Sponsored = {
	args: { branding: puzzlesBranding },
	parameters: lightParameters,
} satisfies Story;

export const SponsoredDark = {
	args: { branding: puzzlesBranding },
	parameters: darkParameters,
} satisfies Story;

export const WithoutPremiumExperiment = {
	args: {
		puzzlesPage: createPuzzlesPage({
			archive,
			config: {
				...config,
				serverSideABTests: {
					...puzzlesHubV3Participation(
						puzzlesHubV3Experiment.control,
					),
				},
			},
		}),
	},
	parameters: lightParameters,
} satisfies Story;

export const AdFree = {
	args: {
		puzzlesPage: { ...puzzlesPage, isAdFreeUser: true },
	},
	parameters: lightParameters,
} satisfies Story;

export const PremiumSubscriber = {
	beforeEach: ({ args }) => {
		mocked(getAuthStatus).mockResolvedValue({
			kind: 'SignedIn',
			accessToken: { accessToken: 'storybook-access-token' },
			idToken: {},
		} as SignedIn);
		mocked(useIsSignedIn).mockReturnValue(true);
		const originalFetch = globalThis.fetch;
		const fetchSpy = spyOn(globalThis, 'fetch').mockImplementation(
			(input, init) => {
				const url =
					input instanceof Request ? input.url : input.toString();
				if (url.includes('/archive-data/')) {
					return Promise.resolve(
						new Response(JSON.stringify(args.puzzlesPage.archive), {
							status: 200,
							headers: { 'Content-Type': 'application/json' },
						}),
					);
				}
				return originalFetch(input, init);
			},
		);
		return () => {
			fetchSpy.mockRestore();
			mocked(getAuthStatus).mockReset();
			mocked(useIsSignedIn).mockReset();
		};
	},
	args: {
		puzzlesPage: createPuzzlesPage({
			archive: {
				...archive,
				items: archive.items.map((item) => ({
					...item,
					hasPremiumEntitlement: true,
				})),
			},
			config,
		}),
	},
	parameters: lightParameters,
	play: async ({ canvasElement }) => {
		await within(canvasElement).findByRole(
			'link',
			{ name: 'Sign in' },
			{ timeout: 5000 },
		);
	},
} satisfies Story;

const archiveItems = (
	puzzle: { puzzleType: string; slug?: string },
	setterName?: string,
) =>
	Array.from({ length: 26 }, (_, index) => {
		const day = String(index + 1).padStart(2, '0');
		return {
			puzzleType: puzzle.puzzleType,
			date: `2026-08-${day}`,
			isWithinFreeWindow: index + 1 >= 20,
			hasPremiumEntitlement: false,
			progress: [15, 21, 24, 25].includes(index + 1) ? 100 : 0,
			...(setterName && { setterName }),
			url: `/puzzles-and-games/${puzzle.slug}/2026-08-${day}`,
		};
	});

const wordWheel = {
	id: 'word-wheel',
	title: 'Word wheel',
	puzzleType: 'WORD_WHEEL',
	slug: 'word-games/word-wheel',
	set: 'word-wheel',
	path: '/puzzles-and-games/word-games/word-wheel/archive',
	startDate: '2025-05-07',
};

const wordGamesArchive: PuzzlesArchive = {
	...archive,
	category: 'word-games',
	title: 'Word games',
	description: 'Choose a word game from our archive.',
	selectedPuzzle: wordWheel,
	puzzles: [wordWheel],
	items: archiveItems(wordWheel),
};

const sudokuPuzzles = ['Easy', 'Medium', 'Hard', 'Killer'].map((title) => {
	const id = `sudoku-${title.toLowerCase()}`;
	return {
		id,
		title,
		puzzleType: id.toUpperCase().replace('-', '_'),
		slug: `logic-puzzles/${id}`,
		set: id,
		path: `/puzzles-and-games/logic-puzzles/${id}/archive`,
		startDate: '2025-05-07',
	};
});
const sudokuMedium = sudokuPuzzles[1]!;

const logicPuzzlesArchive: PuzzlesArchive = {
	...archive,
	category: 'logic-puzzles',
	title: 'Logic puzzles',
	description: 'Choose a logic puzzle from our archive.',
	selectedPuzzle: { ...sudokuMedium, title: 'Medium sudoku' },
	puzzles: sudokuPuzzles,
	items: archiveItems(sudokuMedium),
};

export const WordGames = {
	args: {
		puzzlesPage: createPuzzlesPage({ archive: wordGamesArchive, config }),
	},
	parameters: lightParameters,
} satisfies Story;

export const LogicPuzzles = {
	args: {
		puzzlesPage: createPuzzlesPage({
			archive: logicPuzzlesArchive,
			config,
		}),
	},
	parameters: lightParameters,
} satisfies Story;

const manyCrosswords = [
	...puzzles,
	...['Genius', 'Prize', 'Everyman', 'Azed', 'Speedy'].map((title) => {
		const id = title.toLowerCase();
		return {
			id,
			title,
			puzzleType: id.toUpperCase(),
			slug: `crosswords/${id}`,
			set: id,
			path: `/puzzles-and-games/crosswords/${id}/archive`,
		};
	}),
];

/**
 * More puzzle types than fit on one line: from "tablet" the chips wrap onto
 * extra lines, and below it they scroll as a carousel faded at the edges.
 */
export const ManyPuzzleTypes = {
	args: {
		puzzlesPage: createPuzzlesPage({
			archive: { ...archive, puzzles: manyCrosswords },
			config,
		}),
	},
	parameters: lightParameters,
} satisfies Story;

export const CrosswordsDark = {
	args: { darkModeAvailable: true },
	parameters: darkParameters,
} satisfies Story;

export const WordGamesDark = {
	args: {
		darkModeAvailable: true,
		puzzlesPage: createPuzzlesPage({ archive: wordGamesArchive, config }),
	},
	parameters: darkParameters,
} satisfies Story;

export const LogicPuzzlesDark = {
	args: {
		darkModeAvailable: true,
		puzzlesPage: createPuzzlesPage({
			archive: logicPuzzlesArchive,
			config,
		}),
	},
	parameters: darkParameters,
} satisfies Story;
