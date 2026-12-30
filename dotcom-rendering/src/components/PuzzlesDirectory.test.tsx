import '@testing-library/jest-dom';
import { palette } from '@guardian/source/foundations';
import {
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from '@testing-library/react';
import type { ReactNode } from 'react';
import { puzzlesBranding } from '../../fixtures/manual/puzzlesBranding';
import {
	featuredTriviaPuzzlesContainer,
	triviaPuzzlesContainer,
} from '../../fixtures/manual/puzzlesPage';
import type {
	PuzzleContainer,
	PuzzleItem,
	PuzzlesLayoutType,
} from '../types/puzzlesPage';
import { Island } from './Island';
import { PuzzleCard, Rows } from './PuzzleCard';
import { getPuzzleUrl, PuzzlesDirectory } from './PuzzlesDirectory';

jest.mock('./Island', () => ({
	Island: jest.fn(({ children }: { children: ReactNode }) => children),
}));

const item = (overrides: Partial<PuzzleItem> = {}): PuzzleItem => ({
	id: 'daily-puzzle',
	title: 'Daily puzzle',
	type: 'word-game',
	set: 'all',
	cardVariant: 'primary',
	cadence: 'Today',
	...overrides,
});

const section = (
	overrides: Partial<PuzzleContainer> = {},
): PuzzleContainer => ({
	id: 'word-games',
	title: 'Word games',
	variant: 'standard',
	content: { items: [[item()]], nestedContainers: [] },
	...overrides,
});

describe('Maxi crossword card', () => {
	it.each([
		['large', true, 'featured'],
		['primary', false, 'primary'],
		['compact', false, undefined],
	] as const)(
		'renders the %s variant with the appropriate artwork and setter',
		(cardVariant, isFeatured, artwork) => {
			const { container } = render(
				<PuzzleCard
					isFeatured={isFeatured}
					item={item({
						title: 'Maxi',
						type: 'crossword',
						set: 'maxi',
						cardVariant,
						url: '/crosswords/maxi/1',
						setter: 'Loser',
						gameStatus:
							cardVariant === 'primary' ? 'completed' : undefined,
					})}
				/>,
			);
			expect(
				screen.getByRole('link', { name: /Maxi crossword/ }),
			).toHaveAttribute('href', '/crosswords/maxi/1');
			expect(screen.getByText('New')).toBeInTheDocument();
			expect(screen.getByText('Today')).toBeInTheDocument();
			expect(screen.getByText('By: Loser')).toBeInTheDocument();
			if (cardVariant === 'primary') {
				expect(screen.getByText('Played')).toBeInTheDocument();
			}
			const image = container.querySelector('img');
			if (artwork) {
				expect(image).toHaveAttribute(
					'src',
					`https://uploads.guim.co.uk/2026/11/19/maxi-${artwork}.svg`,
				);
			} else {
				expect(image).toBeNull();
			}
		},
	);
});

describe('"New" badge', () => {
	it.each([
		['wordbox', true],
		['colour-connect', true],
		['impostors', true],
		['word-wheel', false],
	])('on a %s card: %s', (type, isNew) => {
		render(<PuzzleCard isFeatured={false} item={item({ type })} />);
		expect(screen.queryAllByText('New')).toHaveLength(isNew ? 1 : 0);
	});
});

describe('PuzzlesDirectory', () => {
	describe('Hub click tracking', () => {
		it('numbers rendered cards across non-empty rows independently of puzzle indices', () => {
			const { container } = render(
				<PuzzlesDirectory
					layout={{
						containers: [
							section({
								variant: 'featured',
								content: {
									items: [
										[],
										[
											item({
												id: 'first',
												index: 99,
												url: '/crosswords/quick/123',
											}),
											item({ id: 'unavailable' }),
										],
										[],
										[
											item({
												id: 'third',
												cardVariant: 'compact',
												url: 'https://www.wordiply.com/',
											}),
										],
									],
									nestedContainers: [],
								},
							}),
						],
					}}
					renderAds={false}
				/>,
			);

			const links = screen.getAllByRole('link');
			expect(
				links.map((link) => link.getAttribute('data-link-name')),
			).toEqual([
				'puzzles | group-0 | card-@1 | card-first',
				'puzzles | group-1 | card-@3 | card-third',
			]);
			for (const link of links) {
				expect(link.closest('[data-component]')).toHaveAttribute(
					'data-component',
					'puzzles-hub:word-games',
				);
			}
			expect(links[0]).not.toHaveAttribute('target');
			expect(links[1]).toHaveAttribute(
				'href',
				'https://www.wordiply.com/',
			);
			expect(links[1]).toHaveAttribute('target', '_blank');
			expect(links[1]).toHaveAttribute('rel', 'noopener noreferrer');
			expect(container.querySelector('article')).not.toHaveAttribute(
				'data-link-name',
			);
		});

		it('distinguishes repeated destinations in parent and nested section placements', () => {
			const shared = item({
				url: '/puzzles-and-games/word-wheel',
				title: 'Shared puzzle',
			});
			render(
				<PuzzlesDirectory
					layout={{
						containers: ['word-games', 'featured'].map((id) =>
							section({
								id,
								content: {
									items: [[{ ...shared, id: `${id}-main` }]],
									nestedContainers: [
										section({
											id: `daily-${id}`,
											content: {
												items: [
													[
														{
															...shared,
															id: `${id}-nested`,
														},
													],
												],
												nestedContainers: [],
											},
										}),
									],
								},
							}),
						),
					}}
					renderAds={false}
				/>,
			);

			const links = screen.getAllByRole('link', {
				name: 'Shared puzzle Today',
			});
			expect(
				links.map((link) =>
					link
						.closest('[data-component]')
						?.getAttribute('data-component'),
				),
			).toEqual([
				'puzzles-hub:word-games',
				'puzzles-hub:word-games:daily-word-games',
				'puzzles-hub:featured',
				'puzzles-hub:featured:daily-featured',
			]);
			expect(
				links.map((link) => link.getAttribute('data-link-name')),
			).toEqual([
				'puzzles | group-0 | card-@1 | card-word-games-main',
				'puzzles | group-0 | card-@1 | card-word-games-nested',
				'puzzles | group-0 | card-@1 | card-featured-main',
				'puzzles | group-0 | card-@1 | card-featured-nested',
			]);
			for (const link of links) {
				expect(link).toHaveAttribute('href', shared.url);
			}
		});

		it('recalculates positions when the rendered cards change', () => {
			const first = item({
				id: 'first',
				title: 'First',
				url: '/crosswords/quick/123',
			});
			const second = item({
				id: 'second',
				title: 'Second',
				url: '/crosswords/quick/124',
			});
			const renderLayout = (items: PuzzleItem[]) => (
				<PuzzlesDirectory
					layout={{
						containers: [
							section({
								content: {
									items: [items],
									nestedContainers: [],
								},
							}),
						],
					}}
					renderAds={false}
				/>
			);
			const { rerender } = render(renderLayout([first, second]));
			expect(
				screen.getByRole('link', { name: 'Second Today' }),
			).toHaveAttribute(
				'data-link-name',
				'puzzles | group-0 | card-@2 | card-second',
			);

			rerender(renderLayout([second]));
			expect(
				screen.getByRole('link', { name: 'Second Today' }),
			).toHaveAttribute(
				'data-link-name',
				'puzzles | group-0 | card-@1 | card-second',
			);
			expect(
				screen.queryByRole('link', { name: 'First Today' }),
			).not.toBeInTheDocument();
		});

		it('does not opt other shared row consumers into Hub tracking', () => {
			const { container } = render(
				<Rows rows={[[item({ url: '/crosswords/quick/123' })]]} />,
			);
			expect(screen.getByRole('link')).not.toHaveAttribute(
				'data-link-name',
			);
			expect(container.querySelector('[data-component]')).toBeNull();
		});
	});

	it.each([false, true])(
		'renders the supplied MovieGrid artwork (featured: %s)',
		(isFeatured) => {
			const { container } = render(
				<PuzzlesDirectory
					layout={{
						containers: [
							isFeatured
								? featuredTriviaPuzzlesContainer
								: triviaPuzzlesContainer,
						],
					}}
					renderAds={false}
				/>,
			);

			const images = container.querySelectorAll('img');
			expect(images).toHaveLength(2);
			for (const [index, type] of [
				'film-reveal',
				'on-the-ball',
			].entries()) {
				expect(images[index]).toHaveAttribute(
					'src',
					`https://i.guim.co.uk/img/uploads/2026/10/28/${type}-${isFeatured ? 'featured' : 'standard'}.png?width=440&dpr=2&s=none`,
				);
				expect(images[index]).toHaveAttribute('aria-hidden', 'true');
				const link = images[index]?.closest('a');
				expect(link).toHaveAttribute(
					'data-link-name',
					`puzzles | group-0 | card-@${index + 1} | card-${type}-daily | puzzleTypeL1:quiz | puzzleTypeL2:${type.replaceAll('-', '_')} | puzzleTypeL3:${type.replaceAll('-', '_')}`,
				);
				expect(link?.closest('[data-component]')).toHaveAttribute(
					'data-component',
					`puzzles-hub:${isFeatured ? 'featured-moviegrid' : 'trivia-and-quizzes'}`,
				);
			}
		},
	);

	it('links both trivia cards to their dated Guardian pages without invented progress', () => {
		render(
			<PuzzlesDirectory
				layout={{ containers: [triviaPuzzlesContainer] }}
				renderAds={false}
			/>,
		);

		expect(
			screen.getByRole('heading', { level: 2, name: 'Trivia & quizzes' }),
		).toBeInTheDocument();
		for (const [slug, title] of [
			['film-reveal', 'Film reveal'],
			['on-the-ball', 'On the ball'],
		]) {
			expect(
				screen.getByRole('link', { name: `${title} Daily` }),
			).toHaveAttribute(
				'href',
				`/puzzles-and-games/trivia-and-quizzes/${slug}/2026-10-28`,
			);
		}
		expect(screen.queryByText('Played')).not.toBeInTheDocument();
	});

	it('shows sponsorship only on the sponsored container', () => {
		render(
			<PuzzlesDirectory
				layout={{
					containers: [
						section({ id: 'crosswords', title: 'Crosswords' }),
						section(),
					],
				}}
				renderAds={false}
				containerBranding={{ crosswords: puzzlesBranding }}
			/>,
		);

		const [crosswords, wordGames] = screen.getAllByRole('region');
		expect(crosswords).toHaveTextContent('Supported by');
		expect(
			screen.getByRole('link', {
				name: 'Visit the Example sponsor website',
			}),
		).toHaveAttribute('href', 'https://example.com');
		expect(
			within(crosswords!).getByRole('link', { name: 'Learn more' }),
		).toHaveAttribute('href', puzzlesBranding.aboutThisLink);
		expect(
			screen.getByRole('heading', { level: 2, name: 'Crosswords' }),
		).toHaveAttribute('id', 'crosswords-title');
		expect(wordGames).not.toHaveTextContent('Supported by');
	});
	it('renders puzzle tile titles as H3s with descriptive crossword text', () => {
		render(
			<PuzzlesDirectory
				layout={{
					containers: [
						section({
							content: {
								items: [
									[
										item({
											title: 'Mini',
											type: 'crossword',
										}),
									],
								],
								nestedContainers: [],
							},
						}),
					],
				}}
				renderAds={false}
			/>,
		);

		expect(
			screen.getByRole('heading', {
				level: 3,
				name: 'Mini crossword',
			}),
		).toBeInTheDocument();
	});

	it('does not render sidebar links in the crosswords container', () => {
		const { container } = render(
			<PuzzlesDirectory
				layout={{
					containers: [
						section({ id: 'crosswords', title: 'Crosswords' }),
					],
				}}
				renderAds={false}
			/>,
		);
		expect(container.querySelector('#crosswords nav')).toBeNull();
	});
	it.each([
		['crossword', '#fff4f2', '#ab0613'],
		['sudoku', '#f1f8fc', '#0077b6'],
		['wordiply', '#fef9f5', '#c74600'],
		['word-wheel', '#fef9f5', '#c74600'],
		['film-reveal', palette.labs[700], palette.labs[200]],
		['on-the-ball', palette.labs[700], palette.labs[200]],
		['trivia', palette.labs[700], palette.labs[200]],
	])(
		'uses the %s type colours instead of legacy configured colours',
		(type, background, title) => {
			const { container } = render(
				<PuzzlesDirectory
					layout={{
						containers: [
							section({
								content: {
									items: [
										[
											item({
												type,
												backgroundColour: '#000000',
											}),
										],
									],
									nestedContainers: [],
								},
							}),
						],
					}}
					renderAds={false}
				/>,
			);
			expect(container.querySelector('article')).toHaveStyle({
				backgroundColor: `var(--puzzles-card-background, ${background})`,
			});
			expect(container.querySelector('.puzzle-card-title')).toHaveStyle({
				color: `var(--puzzles-card-headline-colour, ${title})`,
			});
		},
	);

	it('describes card artwork without adding it to screen-reader link names', () => {
		const { container } = render(
			<PuzzlesDirectory
				layout={{
					containers: [
						section({
							content: {
								items: [
									[
										item({
											image: '/word-wheel.png',
											imageAlt: 'Word wheel illustration',
											url: '/puzzles-and-games/word-wheel',
										}),
									],
								],
								nestedContainers: [],
							},
						}),
					],
				}}
				renderAds={false}
			/>,
		);
		const image = container.querySelector('img');
		expect(image).toHaveStyle({ width: '181px', height: '145px' });
		expect(
			screen.getByRole('link', { name: 'Daily puzzle Today' }),
		).toHaveStyle({ height: '145px' });
		expect(image).toHaveAttribute('alt', 'Word wheel illustration');
		expect(image).toHaveAttribute('aria-hidden', 'true');
		expect(screen.queryByRole('img')).not.toBeInTheDocument();
		expect(
			screen.getByRole('link', { name: 'Daily puzzle Today' }),
		).toBeInTheDocument();
	});

	it('provides fallback alt text and keeps compact cards text-only', () => {
		const { container } = render(
			<PuzzlesDirectory
				layout={{
					containers: [
						section({
							content: {
								items: [
									[item({ image: '/puzzle.png' })],
									[
										item({
											id: 'compact',
											cardVariant: 'compact',
											image: '/compact.png',
										}),
									],
								],
								nestedContainers: [],
							},
						}),
					],
				}}
				renderAds={false}
			/>,
		);
		expect(container.querySelectorAll('img')).toHaveLength(1);
		expect(container.querySelector('img')).toHaveAttribute(
			'alt',
			'Daily puzzle illustration',
		);
	});

	it('shows setters on crossword cards across variants but not on other puzzles', () => {
		render(
			<PuzzlesDirectory
				layout={{
					containers: [
						section({
							variant: 'featured',
							content: {
								items: [
									...(
										['large', 'primary', 'compact'] as const
									).map((cardVariant) => [
										item({
											id: cardVariant,
											type: 'crossword',
											cardVariant,
											setter: '  Example setter  ',
										}),
									]),
									[
										item({
											id: 'word-wheel',
											setter: 'Ignored setter',
										}),
									],
									[
										item({
											id: 'blank-setter',
											type: 'crossword',
											setter: '  ',
										}),
									],
								],
								nestedContainers: [],
							},
						}),
					],
				}}
				renderAds={false}
			/>,
		);
		expect(screen.getAllByText('By: Example setter')).toHaveLength(3);
		expect(
			screen.queryByText('By: Ignored setter'),
		).not.toBeInTheDocument();
		expect(screen.queryByText('By:')).not.toBeInTheDocument();
		expect(screen.queryByText('Played')).not.toBeInTheDocument();
	});

	it('shows Played from the API state, not the progress value', () => {
		render(
			<PuzzlesDirectory
				layout={{
					containers: [
						section({
							content: {
								items: [
									[
										item({
											id: 'complete',
											gameStatus: 'completed',
											progress: 10,
										}),
									],
									[
										item({
											id: 'started',
											gameStatus: 'in-progress',
											progress: 100,
										}),
									],
								],
								nestedContainers: [],
							},
						}),
					],
				}}
				renderAds={false}
			/>,
		);

		const played = screen.getByText('Played');
		expect(played).toBeInTheDocument();
		expect(played.querySelector('svg')).toBeInTheDocument();
		expect(screen.getAllByText('Played')).toHaveLength(1);
		expect(screen.getAllByText('Daily puzzle')).toHaveLength(2);
	});

	it('shows In progress for a game in progress, not for a crossword or an unknown game', () => {
		render(
			<PuzzlesDirectory
				layout={{
					containers: [
						section({
							content: {
								items: [
									[
										item({
											id: 'sudoku-easy',
											title: 'Easy sudoku',
											type: 'sudoku',
											set: 'easy',
											gameStatus: 'in-progress',
										}),
									],
									[
										item({
											id: 'crossword-quick',
											title: 'Quick crossword',
											type: 'crossword',
											set: 'quick',
											gameStatus: 'in-progress',
										}),
									],
									[
										item({
											id: 'unknown',
											gameStatus: 'in-progress',
										}),
									],
								],
								nestedContainers: [],
							},
						}),
					],
				}}
				renderAds={false}
			/>,
		);

		const labels = screen.getAllByText('In progress');
		expect(labels).toHaveLength(1);
		expect(labels[0]?.closest('a, div')).toHaveTextContent('Easy sudoku');
		expect(screen.queryByText('Played')).not.toBeInTheDocument();
	});

	describe('progress bar', () => {
		const renderSudoku = (overrides: Partial<PuzzleItem>) =>
			render(
				<PuzzlesDirectory
					layout={{
						containers: [
							section({
								content: {
									items: [
										[
											item({
												id: 'sudoku-easy',
												type: 'sudoku',
												set: 'easy',
												gameStatus: 'in-progress',
												...overrides,
											}),
										],
									],
									nestedContainers: [],
								},
							}),
						],
					}}
					renderAds={false}
				/>,
			);
		const bar = () =>
			screen
				.getByText('In progress')
				.querySelector<HTMLElement>('span[aria-hidden="true"] > span');

		it.each([undefined, Number.NaN, -5, 0, 10, 50, 90, 100, 150])(
			'is always half full, whatever the API progress value (%s)',
			(progress) => {
				renderSudoku({ progress });
				expect(bar()?.style.width).toBe('50%');
				expect(bar()?.parentElement).toHaveAttribute(
					'aria-hidden',
					'true',
				);
			},
		);

		it('is not drawn for a crossword in progress', () => {
			renderSudoku({
				id: 'crossword-quick',
				type: 'crossword',
				set: 'quick',
				progress: 40,
			});
			expect(screen.queryByText('In progress')).not.toBeInTheDocument();
			expect(
				document.querySelector('span[aria-hidden="true"] > span'),
			).toBeNull();
		});
	});

	it.each(['not-started', 'completed'] as const)(
		'shows no In progress for a game that is %s',
		(gameStatus) => {
			render(
				<PuzzlesDirectory
					layout={{
						containers: [
							section({
								content: {
									items: [
										[
											item({
												id: 'sudoku-easy',
												type: 'sudoku',
												set: 'easy',
												gameStatus,
											}),
										],
									],
									nestedContainers: [],
								},
							}),
						],
					}}
					renderAds={false}
				/>,
			);

			expect(screen.queryByText('In progress')).not.toBeInTheDocument();
		},
	);

	it('shows no state for a card the API reports nothing or not-started on', () => {
		render(
			<PuzzlesDirectory
				layout={{
					containers: [
						section({
							content: {
								items: [
									[item({ id: 'none' })],
									[
										item({
											id: 'zero',
											gameStatus: 'not-started',
											progress: 50,
										}),
									],
								],
								nestedContainers: [],
							},
						}),
					],
				}}
				renderAds={false}
			/>,
		);

		expect(screen.queryByText('Played')).not.toBeInTheDocument();
	});
	it('renders unique desktop and mobile IDs for multiple blueprint slots', () => {
		const layout: PuzzlesLayoutType = {
			containers: ['inline1', 'inline2'].map((adSlot) =>
				section({
					id: adSlot,
					title: '',
					variant: 'ad',
					adSlot,
					content: { items: [], nestedContainers: [] },
				}),
			),
		};
		const { rerender } = render(
			<PuzzlesDirectory layout={layout} renderAds={true} />,
		);
		const ids = Array.from(
			document.querySelectorAll('.js-ad-slot'),
			({ id }) => id,
		);
		expect(ids).toEqual([
			'dfp-ad--fronts-banner-1',
			'dfp-ad--inline1--mobile',
			'dfp-ad--fronts-banner-2',
			'dfp-ad--inline2--mobile',
		]);
		expect(new Set(ids).size).toBe(ids.length);
		rerender(<PuzzlesDirectory layout={layout} renderAds={false} />);
		expect(document.querySelector('.js-ad-slot')).not.toBeInTheDocument();
	});

	it('does not render a disabled featured container', () => {
		render(
			<PuzzlesDirectory
				layout={{
					containers: [
						section({
							enabled: false,
							id: 'featured',
							title: 'Featured today',
							variant: 'featured',
						}),
					],
				}}
				renderAds={false}
			/>,
		);

		expect(
			screen.queryByRole('heading', { name: 'Featured today' }),
		).not.toBeInTheDocument();
	});

	it('uses JSON ordering, rows, variants, cadence and configured spans', () => {
		const nested = section({
			id: 'nested',
			title: 'Nested',
			desktopSpan: 6,
			content: {
				items: [
					[
						item({
							id: 'compact',
							title: 'Compact',
							cardVariant: 'compact',
							cadence: 'Bi-monthly',
						}),
					],
				],
				nestedContainers: [],
			},
		});
		const layout: PuzzlesLayoutType = {
			containers: [
				section({ id: 'first', title: 'First' }),
				section({
					id: 'second',
					title: 'Second',
					content: {
						items: [[item({ id: 'large', cardVariant: 'large' })]],
						nestedContainers: [nested],
					},
				}),
			],
		};
		render(<PuzzlesDirectory layout={layout} renderAds={false} />);
		expect(
			screen
				.getAllByRole('heading', { level: 2 })
				.map(({ textContent }) => textContent),
		).toEqual(['First', 'Second']);
		expect(screen.getByText('Bi-monthly')).toBeInTheDocument();
		expect(
			screen.getByText('Compact').closest('article'),
		).toBeInTheDocument();
		expect(
			screen.queryByRole('heading', { name: 'Nested' }),
		).not.toBeInTheDocument();
	});

	it('resolves internal and external URLs safely and never emits a hash fallback', () => {
		expect(
			getPuzzleUrl(
				item({
					slug: 'word-games/word-wheel',
					variant: 'iframe-page',
					date: '2026-09-16',
				}),
			),
		).toBe('/puzzles-and-games/word-games/word-wheel/2026-09-16');
		expect(
			getPuzzleUrl(
				item({
					slug: 'logic-puzzles/sudoku-easy',
					variant: 'iframe-page',
				}),
			),
		).toBe('/puzzles-and-games/logic-puzzles/sudoku-easy');
		expect(
			getPuzzleUrl(item({ slug: 'word-wheel', variant: 'archive-page' })),
		).toBe('/puzzles-and-games/word-wheel/archive');
		expect(getPuzzleUrl(item({ url: '/crosswords/quick/123' }))).toBe(
			'/crosswords/quick/123',
		);
		expect(getPuzzleUrl(item({ url: 'https://example.com/play' }))).toBe(
			'https://example.com/play',
		);
		expect(getPuzzleUrl(item({ url: '/legacy' }))).toBeUndefined();

		render(
			<PuzzlesDirectory
				layout={{
					containers: [
						section({
							content: {
								items: [
									[
										item({ id: 'missing' }),
										item({
											id: 'external',
											title: 'External',
											url: 'https://example.com',
										}),
									],
								],
								nestedContainers: [],
							},
						}),
					],
				}}
				renderAds={false}
			/>,
		);
		expect(screen.getByText('Daily puzzle').closest('a')).toBeNull();
		expect(screen.getByRole('link', { name: /External/ })).toHaveAttribute(
			'rel',
			'noopener noreferrer',
		);
		expect(document.querySelector('a[href="#"]')).not.toBeInTheDocument();
	});

	it('omits missing images and empty sections, and follows the ad-free flag', () => {
		const layout: PuzzlesLayoutType = {
			containers: [
				section(),
				section({
					id: 'empty',
					title: 'Empty',
					content: { items: [], nestedContainers: [] },
				}),
				section({
					id: 'ad',
					title: '',
					variant: 'ad',
					adSlot: 'inline2',
					content: { items: [], nestedContainers: [] },
				}),
			],
		};
		const { rerender } = render(
			<PuzzlesDirectory layout={layout} renderAds={false} />,
		);
		expect(
			screen.queryByRole('heading', { name: 'Empty' }),
		).not.toBeInTheDocument();
		expect(document.querySelector('img')).not.toBeInTheDocument();
		expect(document.querySelector('.js-ad-slot')).not.toBeInTheDocument();
		rerender(<PuzzlesDirectory layout={layout} renderAds={true} />);
		expect(
			document.getElementById('dfp-ad--fronts-banner-2'),
		).toHaveAttribute('data-name', 'fronts-banner-2');
		expect(
			document.getElementById('dfp-ad--inline2--mobile'),
		).toHaveAttribute('data-name', 'inline2');
	});

	it('renders the archive dropdown and closes it with Escape or an outside click', async () => {
		const archives = [
			item({
				id: 'archive-a',
				title: 'Archive A',
				cardVariant: 'archive',
				cadence: undefined,
				url: '/crosswords/series/quick',
			}),
			item({
				id: 'archive-b',
				title: 'Archive B',
				cardVariant: 'archive',
				cadence: undefined,
				url: '/crosswords/series/cryptic',
			}),
		];
		render(
			<PuzzlesDirectory
				layout={{
					containers: [
						section({
							id: 'multiple',
							title: 'Multiple',
							content: {
								items: [[item({ id: 'multiple-card' })]],
								nestedContainers: [],
								archiveChoices: archives,
							},
						}),
					],
				}}
				renderAds={false}
			/>,
		);
		const summary = screen.getByText('Multiple archive').closest('summary');
		const islandProps = jest.mocked(Island).mock.calls.at(-1)?.[0];
		expect(islandProps).toMatchObject({ priority: 'critical' });
		expect(islandProps).not.toHaveProperty('defer');
		expect(summary).not.toBeNull();
		expect(summary!.querySelectorAll('svg')[1]).toHaveAttribute(
			'viewBox',
			'0 0 14 9',
		);
		expect(summary!.querySelectorAll('svg')[1]).toHaveAttribute(
			'aria-hidden',
			'true',
		);
		fireEvent.click(summary!);
		const archiveLink = screen.getByRole('link', { name: 'Archive A' });
		expect(archiveLink).toHaveAttribute('href', '/crosswords/series/quick');
		expect(archiveLink.closest('[data-component]')).toHaveAttribute(
			'data-component',
			'puzzles-archive-menu:multiple',
		);
		expect(archiveLink).toHaveAttribute(
			'data-link-name',
			'archive | select | item-archive-a | position-@1',
		);
		await waitFor(() =>
			expect(summary!.closest('details')).toHaveAttribute('open'),
		);
		fireEvent.keyDown(document, { key: 'Escape' });
		await waitFor(() =>
			expect(summary!.closest('details')).not.toHaveAttribute('open'),
		);
		fireEvent.click(summary!);
		fireEvent.click(document.body);
		await waitFor(() =>
			expect(summary!.closest('details')).not.toHaveAttribute('open'),
		);
		fireEvent.click(summary!);
		fireEvent.mouseDown(document.body);
		await waitFor(() =>
			expect(summary!.closest('details')).not.toHaveAttribute('open'),
		);
		fireEvent.click(summary!);
		fireEvent.pointerDown(summary!.querySelectorAll('svg')[1]!);
		expect(summary!.closest('details')).toHaveAttribute('open');
		fireEvent.pointerDown(document.body);
		expect(summary!.closest('details')).not.toHaveAttribute('open');
	});

	it('attributes nested archive menus to their full section path', () => {
		render(
			<PuzzlesDirectory
				layout={{
					containers: [
						section({
							content: {
								items: [],
								nestedContainers: [
									section({
										id: 'daily',
										title: 'Daily games',
										content: {
											items: [[item()]],
											nestedContainers: [],
											archiveChoices: [
												item({
													id: 'archive-daily',
													title: 'Daily archive',
													url: '/puzzles-and-games/word-games/archive',
													cardVariant: 'archive',
												}),
											],
										},
									}),
								],
							},
						}),
					],
				}}
				renderAds={false}
			/>,
		);
		fireEvent.click(screen.getByText('Daily games archive'));
		expect(
			screen
				.getByRole('link', { name: 'Daily archive' })
				.closest('[data-component]'),
		).toHaveAttribute(
			'data-component',
			'puzzles-archive-menu:word-games:daily',
		);
	});

	it('renders a single archive choice as a dropdown', () => {
		render(
			<PuzzlesDirectory
				layout={{
					containers: [
						section({
							content: {
								items: [[item()]],
								nestedContainers: [],
								archiveChoices: [
									item({
										id: 'archive-word-games',
										title: 'Word games',
										cardVariant: 'archive',
										url: '/puzzles-and-games/word-games/archive',
									}),
								],
							},
						}),
					],
				}}
				renderAds={false}
			/>,
		);

		const summary = screen
			.getByText('Word games archive')
			.closest('summary');
		expect(summary).not.toBeNull();
		expect(summary!.querySelectorAll('svg')[1]).toHaveAttribute(
			'viewBox',
			'0 0 14 9',
		);
		expect(
			screen.getByRole('link', { name: 'Word games' }),
		).toHaveAttribute('href', '/puzzles-and-games/word-games/archive');
	});
});
