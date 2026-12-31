import { render, screen } from '@testing-library/react';
import { createPuzzlePage } from '../../fixtures/manual/puzzlePage';
import { puzzlesBranding } from '../../fixtures/manual/puzzlesBranding';
import { ConfigProvider } from '../components/ConfigContext';
import {
	puzzlesHubV3Experiment,
	puzzlesHubV3Participation,
} from '../lib/puzzlesHubVersionExperiment';
import { extractNAV } from '../model/extract-nav';
import { getPuzzleConfig } from '../model/puzzles/puzzleConfigs';
import type { Branding } from '../types/branding';
import { PuzzlePageLayout } from './PuzzlePageLayout';

jest.mock('../lib/bridgetApi', () => jest.fn());
jest.mock('../lib/useMatchMedia', () => ({
	...jest.requireActual('../lib/useMatchMedia'),
	useMatchMedia: jest.fn(() => true),
}));
/**
 * `Masthead`'s `TopBar`/`TopBarSupport`/`ReaderRevenueLinks`/
 * `StickyBottomBanner` all read these two hooks, which fetch real
 * ophan/identity state in a `useEffect` and only resolve after this
 * file's `render()` calls have already returned - React then warns "not
 * wrapped in act(...)" for every one of them, on every test, since nothing
 * here awaits that later, unmocked async resolution. Mocked to return a
 * fixed value synchronously instead, matching `useMatchMedia`'s mock
 * above - not a `PuzzlePageLayout`-specific concern, just this suite's own
 * async noise.
 */
jest.mock('../lib/usePageViewId', () => ({
	usePageViewId: jest.fn(() => 'test-page-view-id'),
}));
jest.mock('../lib/useAuthStatus', () => ({
	useAuthStatus: jest.fn(() => ({ kind: 'SignedOut' })),
	useIsSignedIn: jest.fn(() => false),
}));
/**
 * `StickyBottomBanner` also reads these two (both backed by `swr`), same
 * mock shape its own `StickyBottomBanner.island.test.tsx` already uses.
 */
jest.mock('../lib/useBraze', () => ({
	useBraze: jest.fn().mockReturnValue({
		brazeMessages: {},
		brazeCards: undefined,
		braze: null,
	}),
}));
jest.mock('../lib/useAB', () => ({
	useAB: jest.fn().mockReturnValue(null),
}));

const v3On = puzzlesHubV3Participation(puzzlesHubV3Experiment.variant);

const renderPuzzlePageLayout = (
	slug: string,
	overrides: Parameters<typeof createPuzzlePage>[1] = {},
	branding?: Branding,
	darkModeAvailable = false,
) => {
	const puzzlePage = createPuzzlePage(slug, overrides);
	const puzzleConfig = getPuzzleConfig(slug);
	if (!puzzleConfig) throw new Error(`missing config for ${slug}`);

	return render(
		<ConfigProvider
			value={{
				renderingTarget: 'Web',
				darkModeAvailable,
				assetOrigin: '/',
				editionId: 'UK',
			}}
		>
			<PuzzlePageLayout
				puzzlePage={{ ...puzzlePage, puzzleConfig }}
				NAV={extractNAV(puzzlePage.nav)}
				darkModeAvailable={darkModeAvailable}
				branding={branding}
			/>
		</ConfigProvider>,
	);
};

/** Wider than the 140px cap, so the rendered logo is scaled down. */
const wideLogoBranding = {
	...puzzlesBranding,
	logo: {
		...puzzlesBranding.logo,
		dimensions: { width: 280, height: 180 },
	},
};

describe('PuzzlePageLayout', () => {
	it('has the target of the "Skip to main content" link, once', () => {
		const { container } = renderPuzzlePageLayout('film-reveal');
		expect(container.querySelectorAll('#maincontent')).toHaveLength(1);
	});

	it('passes the API progress identity into the access gate island for hydration', () => {
		const page = createPuzzlePage('film-reveal');
		const progressIdentity = {
			puzzleId: 'moviegrid-filmreveal-394',
			puzzleType: 'FILMREVEAL',
			publishDate: '2026-11-02T00:00:00Z',
		};
		const { container } = renderPuzzlePageLayout('film-reveal', {
			instance: { ...page.instance, progressIdentity },
		});
		const props = container
			.querySelector('gu-island[name="PuzzleAccessGate"]')
			?.getAttribute('props');
		expect(JSON.parse(props!)).toEqual(
			expect.objectContaining({ progressIdentity }),
		);
	});

	it('passes the absolute contributions service URL to the banner island, as Crosswords do', () => {
		const { container } = renderPuzzlePageLayout('sudoku-easy', {
			contributionsServiceUrl: 'https://contributions.guardianapis.com',
		});
		const props = container
			.querySelector('gu-island[name="StickyBottomBanner"]')
			?.getAttribute('props');
		expect(JSON.parse(props!)).toEqual(
			expect.objectContaining({
				contributionsServiceUrl:
					'https://contributions.guardianapis.com',
			}),
		);
	});

	it.each([
		['film-reveal', 'Film reveal'],
		['on-the-ball', 'On the ball'],
	])(
		'renders the %s headline and trivia section link without print',
		(slug, title) => {
			renderPuzzlePageLayout(slug);

			expect(
				screen.getByRole('heading', { level: 1, name: title }),
			).toBeInTheDocument();
			expect(
				screen
					.getAllByRole('link', { name: 'Trivia & quizzes' })
					.find(
						(link) =>
							link.getAttribute('data-component') === 'section',
					),
			).toHaveAttribute(
				'href',
				'/puzzles-and-games/trivia-and-quizzes/archive',
			);
			const preferredSource = screen.getByRole('link', {
				name: 'Prefer the Guardian on Google',
			});
			expect(preferredSource).toHaveAttribute(
				'href',
				'https://www.google.com/preferences/source?q=theguardian.com',
			);
			expect(preferredSource).toHaveAttribute(
				'data-print-layout',
				'hide',
			);
			expect(
				screen.queryByRole('button', { name: /print/i }),
			).not.toBeInTheDocument();
		},
	);

	it.each([
		{ slug: 'word-wheel', isAdFreeUser: false },
		{ slug: 'word-wheel', isAdFreeUser: true },
		{ slug: 'sudoku-easy', isAdFreeUser: false },
	])(
		'renders the sponsor with a capped logo for $slug (ad-free: $isAdFreeUser)',
		({ slug, isAdFreeUser }) => {
			renderPuzzlePageLayout(slug, { isAdFreeUser }, wideLogoBranding);
			expect(screen.getByText('Supported by')).toBeInTheDocument();
			expect(
				screen.getByRole('img', { name: 'Example sponsor' }),
			).toHaveAttribute('width', '140');
			expect(
				screen.getByRole('link', { name: 'Learn more' }),
			).toHaveAttribute('href', puzzlesBranding.aboutThisLink);
		},
	);

	it('omits the Learn more link when the game sponsor has no about URL', () => {
		renderPuzzlePageLayout(
			'word-wheel',
			{},
			{ ...puzzlesBranding, aboutThisLink: '' },
		);
		expect(screen.getByText('Supported by')).toBeInTheDocument();
		expect(
			screen.queryByRole('link', { name: 'Learn more' }),
		).not.toBeInTheDocument();
	});

	it.each(['word-wheel', 'sudoku-easy'])(
		'renders no sponsor for %s when no branding is provided',
		(slug) => {
			renderPuzzlePageLayout(slug);
			expect(screen.queryByText('Supported by')).not.toBeInTheDocument();
		},
	);

	it('renders the design-provided headline text, not raw instance.title', () => {
		renderPuzzlePageLayout('sudoku-easy');

		expect(
			screen.getByRole('heading', {
				level: 1,
				name: 'Easy sudoku',
			}),
		).toBeInTheDocument();
	});

	it('renders a dateline-style puzzleDate next to the title when present', () => {
		renderPuzzlePageLayout('sudoku-easy');

		expect(screen.getByText('Fri 11 Sep 2026')).toBeInTheDocument();
	});

	it('does not render a date when puzzleDate is absent', () => {
		renderPuzzlePageLayout('sudoku-easy', {
			instance: {
				...createPuzzlePage('sudoku-easy').instance,
				puzzleDate: undefined,
			},
		});

		expect(screen.queryByText('Fri 11 Sep 2026')).not.toBeInTheDocument();
	});

	it('renders the puzzle family name as the series kicker, and the puzzleGroup label as the section link below it', () => {
		const { container } = renderPuzzlePageLayout('sudoku-easy');

		expect(
			container.querySelector('a[data-component="series"]'),
		).toHaveTextContent('Sudoku');
		expect(
			container.querySelector('a[data-component="section"]'),
		).toHaveTextContent('Logic puzzles');
	});

	it('renders the series/section links as root-relative paths, not absolute production URLs', () => {
		const { container } = renderPuzzlePageLayout('sudoku-easy');

		expect(
			container.querySelector('a[data-component="series"]'),
		).toHaveAttribute(
			'href',
			'/puzzles-and-games/logic-puzzles/sudoku-easy/archive',
		);
		expect(
			container.querySelector('a[data-component="section"]'),
		).toHaveAttribute('href', '/puzzles-and-games/logic-puzzles/archive');
		for (const component of ['series', 'section']) {
			const link = container.querySelector(
				`a[data-component="${component}"]`,
			);
			expect(link).toHaveAttribute(
				'data-link-name',
				`article ${component}`,
			);
			expect(
				link?.parentElement?.closest('[data-link-name]'),
			).toHaveAttribute(
				'data-link-name',
				'puzzles | in-page-nav | puzzle-page',
			);
		}
	});

	/**
	 * "Logic puzzles" is ambiguous by accessible name alone: the
	 * `ArticleTitle` section kicker link (`data-component="section"`,
	 * relative href, always rendered - see the test above) has the exact
	 * same text (and, for Logic puzzles/Word games, the same archive href) as
	 * this sub-nav child link. Sub-nav child links are looked
	 * up by href, excluding the section kicker, instead of by role/name to avoid matching
	 * the wrong element.
	 */
	const subNavChildHrefs = {
		Crosswords: '/puzzles-and-games/crosswords/archive',
		'Word games': '/puzzles-and-games/word-games/archive',
		'Logic puzzles': '/puzzles-and-games/logic-puzzles/archive',
		'Trivia & quizzes': '/puzzles-and-games/trivia-and-quizzes/archive',
	};

	it('tracks the "Puzzles & games" parent sub-nav link', () => {
		const { container } = renderPuzzlePageLayout('sudoku-easy');

		expect(
			container.querySelector(
				'[data-testid="sub-nav"] a[href="/puzzles-and-games"]',
			),
		).toHaveAttribute(
			'data-link-name',
			'header : subnav : Puzzles & games',
		);
	});

	it('attributes Useful links to the puzzle page', () => {
		const page = createPuzzlePage('sudoku-easy');
		renderPuzzlePageLayout('sudoku-easy', {
			config: { ...page.config, edition: 'INT' },
			instance: {
				...page.instance,
				puzzlesSupporting: {
					usefulLinks: [
						{
							title: 'Puzzle help',
							url: 'https://example.com/help',
						},
					],
				},
			},
		});
		expect(
			screen.getByRole('link', { name: 'Puzzle help' }),
		).toHaveAttribute('data-component', 'puzzles-useful-links:puzzle-page');
	});

	describe('Useful links colours', () => {
		const renderedCss = () =>
			Array.from(document.styleSheets)
				.flatMap((sheet) => Array.from(sheet.cssRules))
				.map((rule) => rule.cssText)
				.join('\n');

		const renderWithUsefulLinks = (darkModeAvailable: boolean) => {
			const page = createPuzzlePage('sudoku-easy');
			renderPuzzlePageLayout(
				'sudoku-easy',
				{
					config: { ...page.config, edition: 'INT' },
					instance: {
						...page.instance,
						puzzlesSupporting: {
							usefulLinks: [
								{
									title: 'Puzzle help',
									url: 'https://example.com/help',
								},
							],
						},
					},
				},
				undefined,
				darkModeAvailable,
			);
		};

		it('defines the puzzles colours for the links, with dark mode when available', () => {
			renderWithUsefulLinks(true);
			const css = renderedCss();

			expect(css).toContain('--puzzles-page-background');
			expect(css).toContain('prefers-color-scheme: dark');
			expect(css).toContain('--puzzles-text-colour: #DCDCDC');
		});
	});

	describe('puzzles sub-nav child links', () => {
		it('renders all categories without experiment participation', () => {
			const { container } = renderPuzzlePageLayout('sudoku-easy', {
				config: {
					...createPuzzlePage('sudoku-easy').config,
					edition: 'INT',
				},
			});

			for (const [name, href] of Object.entries(subNavChildHrefs)) {
				const link = container.querySelector(
					`a[href="${href}"]:not([data-component="section"])`,
				);
				expect(link).toBeInTheDocument();
				expect(link).toHaveTextContent(name);
			}
		});
	});

	describe('print button (Sudoku-only, per PR #16700 review)', () => {
		it('does not render the print button for a sudoku puzzle', () => {
			const { container } = renderPuzzlePageLayout('sudoku-easy');

			expect(
				screen.queryByRole('button', { name: 'Print version' }),
			).not.toBeInTheDocument();
			const props = container
				.querySelector('gu-island[name="ShareButton"]')
				?.getAttribute('props');
			expect(JSON.parse(props!)).toEqual(
				expect.objectContaining({
					puzzleTrackingContext: {
						slug: 'sudoku-easy',
						date: '2026-09-11',
						provider: 'amuselabs',
					},
				}),
			);
		});

		describe('when `printEnabled` is turned back on', () => {
			let printEnabled: { restore: () => void };

			beforeEach(() => {
				printEnabled = jest.replaceProperty(
					getPuzzleConfig('sudoku-easy')!,
					'printEnabled',
					true,
				);
			});

			afterEach(() => {
				printEnabled.restore();
			});

			it('renders the print button with its tracking name', () => {
				renderPuzzlePageLayout('sudoku-easy');

				expect(
					screen.getByRole('button', { name: 'Print version' }),
				).toHaveAttribute(
					'data-link-name',
					'puzzles | print-request | slug-sudoku-easy | date-2026-09-11 | provider-amuselabs | puzzleTypeL1:number | puzzleTypeL2:sudoku | puzzleTypeL3:easy_sudoku',
				);
			});
		});

		it('does not render the print button for word-wheel', () => {
			renderPuzzlePageLayout('word-wheel');

			expect(
				screen.queryByRole('button', { name: 'Print version' }),
			).not.toBeInTheDocument();
		});

		it('does not render the print button for wordiply', () => {
			renderPuzzlePageLayout('wordiply');

			expect(
				screen.queryByRole('button', { name: 'Print version' }),
			).not.toBeInTheDocument();
		});
	});

	describe('"More from Puzzles & Games" rail', () => {
		it('renders the rail when data is present', () => {
			const { container } = renderPuzzlePageLayout('sudoku-easy', {
				config: {
					...createPuzzlePage('sudoku-easy').config,
					edition: 'INT',
				},
			});

			expect(
				screen.getByRole('heading', {
					name: 'More from Puzzles & games',
				}),
			).toBeInTheDocument();
			expect(
				container.querySelector(
					'[data-component="puzzles-more-from:puzzle-page"]',
				),
			).toBeInTheDocument();
			const props = container
				.querySelector('gu-island[name="RelatedPuzzlesRailEnhanced"]')
				?.getAttribute('props');
			expect(JSON.parse(props!)).toEqual(
				expect.objectContaining({ source: 'puzzle-page' }),
			);
		});

		it('does not render the rail when moreFromPuzzlesAndGames is empty', () => {
			renderPuzzlePageLayout('sudoku-easy', {
				config: {
					...createPuzzlePage('sudoku-easy').config,
					edition: 'INT',
				},
				instance: {
					...createPuzzlePage('sudoku-easy').instance,
					moreFromPuzzlesAndGames: [],
				},
			});

			expect(
				screen.queryByRole('heading', {
					name: 'More from Puzzles & games',
				}),
			).not.toBeInTheDocument();
		});
	});

	describe('ads (isAdFreeUser, canRenderAds)', () => {
		it('renders ad slots for a non-ad-free reader', () => {
			const { container } = renderPuzzlePageLayout('sudoku-easy', {
				isAdFreeUser: false,
			});

			const headerSlot = container.querySelector(
				'#dfp-ad--top-above-nav',
			);
			expect(headerSlot).toBeInTheDocument();
			expect(
				headerSlot?.closest('[data-print-layout="hide"]')
					?.parentElement,
			).toBe(container);
			const merchandisingSlot = container.querySelector(
				'#dfp-ad--merchandising-high',
			);
			expect(merchandisingSlot).toBeInTheDocument();
			expect(merchandisingSlot).not.toHaveAttribute('data-label-show');
			expect(
				merchandisingSlot?.closest('[data-print-layout="hide"]'),
			).toBeInTheDocument();
			const game = container.querySelector(
				'[data-layout="PuzzlePageLayout"] article',
			);
			const mobileSlot = container.querySelector(
				'#dfp-ad--crossword-banner-mobile',
			);
			expect(game).toBeInTheDocument();
			expect(mobileSlot).toHaveClass(
				'js-ad-slot',
				'ad-slot--crossword-banner-mobile',
			);
			expect(mobileSlot).toHaveAttribute(
				'data-name',
				'crossword-banner-mobile',
			);
			expect(game?.compareDocumentPosition(mobileSlot as Node)).toBe(
				Node.DOCUMENT_POSITION_FOLLOWING,
			);
		});

		it('does not render any ad slots for an ad-free reader', () => {
			const { container } = renderPuzzlePageLayout('sudoku-easy', {
				isAdFreeUser: true,
			});

			expect(
				container.querySelector('#dfp-ad--merchandising-high'),
			).not.toBeInTheDocument();
			expect(
				container.querySelector('#dfp-ad--merchandising'),
			).not.toBeInTheDocument();
			expect(
				container.querySelector('#dfp-ad--right'),
			).not.toBeInTheDocument();
			expect(
				container.querySelector('#dfp-ad--crossword-banner-mobile'),
			).not.toBeInTheDocument();
		});

		const renderPremiumPuzzle = (
			serverSideABTests: Record<string, string>,
			requiresSubscription: boolean | undefined = true,
		) => {
			const base = createPuzzlePage('sudoku-easy');
			return renderPuzzlePageLayout('sudoku-easy', {
				isAdFreeUser: false,
				config: { ...base.config, serverSideABTests },
				instance: { ...base.instance, requiresSubscription },
			});
		};

		const gateProps = (container: HTMLElement) =>
			JSON.parse(
				container
					.querySelector('gu-island[name="PuzzleAccessGate"]')
					?.getAttribute('props') ?? '{}',
			) as { requiresSubscription?: boolean };

		it('does not render any ad slots for a premium puzzle, even for a non-ad-free reader', () => {
			const { container } = renderPremiumPuzzle(v3On);

			expect(
				container.querySelector('#dfp-ad--top-above-nav'),
			).not.toBeInTheDocument();
			expect(
				container.querySelector('#dfp-ad--merchandising-high'),
			).not.toBeInTheDocument();
			expect(
				container.querySelector('#dfp-ad--merchandising'),
			).not.toBeInTheDocument();
			expect(
				container.querySelector('#dfp-ad--right'),
			).not.toBeInTheDocument();
			expect(
				container.querySelector('#dfp-ad--crossword-banner-mobile'),
			).not.toBeInTheDocument();
			expect(gateProps(container).requiresSubscription).toBe(true);
		});

		it('still renders ad slots when the puzzle is explicitly not premium', () => {
			const { container } = renderPremiumPuzzle(v3On, false);

			expect(
				container.querySelector('#dfp-ad--merchandising-high'),
			).toBeInTheDocument();
			expect(gateProps(container).requiresSubscription).toBe(false);
		});

		it.each([
			['no test participation', {}],
			[
				'v3 in control',
				puzzlesHubV3Participation(puzzlesHubV3Experiment.control),
			],
		] as const)(
			'treats a premium puzzle as free outside puzzles-new-hub-v3 (%s)',
			(_label, serverSideABTests) => {
				const { container } = renderPremiumPuzzle(serverSideABTests);

				expect(
					container.querySelector('#dfp-ad--merchandising-high'),
				).toBeInTheDocument();
				expect(gateProps(container).requiresSubscription).toBe(false);
			},
		);
	});
});
