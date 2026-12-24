import type { AmuseLabsIframeConfig } from '../model/puzzles/puzzleConfigs';
import { puzzleConfigs } from '../model/puzzles/puzzleConfigs';
import {
	buildAmuseLabsUrl,
	buildWordiplyUrl,
	resolvePuzzleIframeUrl,
} from './puzzleIframeUrl';

const easyConfig = puzzleConfigs['sudoku-easy']!
	.iframe as AmuseLabsIframeConfig;
const killerConfig = puzzleConfigs['sudoku-killer']!
	.iframe as AmuseLabsIframeConfig;

describe('buildAmuseLabsUrl', () => {
	it('builds the base URL with set/embed/idx when signed out and dark mode off', () => {
		expect(
			buildAmuseLabsUrl(easyConfig, { userId: null, darkMode: false }),
		).toBe(
			'https://tg.amuselabs.com/guardian/date-picker?set=guardian-sudoku-easy&embed=1&idx=1&darkMode=0',
		);
	});

	it('appends uid when signed in', () => {
		expect(
			buildAmuseLabsUrl(easyConfig, {
				userId: 'user-123',
				darkMode: false,
			}),
		).toBe(
			'https://tg.amuselabs.com/guardian/date-picker?set=guardian-sudoku-easy&embed=1&idx=1&uid=user-123&darkMode=0',
		);
	});

	it('omits uid entirely when signed out (not uid=null or empty)', () => {
		const url = buildAmuseLabsUrl(easyConfig, {
			userId: null,
			darkMode: false,
		});
		expect(new URL(url).searchParams.has('uid')).toBe(false);
	});

	it('sends darkMode=1 as a plain literal query value when dark mode is on', () => {
		const url = buildAmuseLabsUrl(easyConfig, {
			userId: null,
			darkMode: true,
		});
		expect(new URL(url).searchParams.get('darkMode')).toBe('1');
	});

	it('always includes darkMode, unlike uid which is conditional', () => {
		const url = buildAmuseLabsUrl(easyConfig, {
			userId: null,
			darkMode: false,
		});
		expect(new URL(url).searchParams.has('darkMode')).toBe(true);
	});

	it('combines uid and darkMode when signed in with dark mode on', () => {
		expect(
			buildAmuseLabsUrl(killerConfig, {
				userId: 'user-123',
				darkMode: true,
			}),
		).toBe(
			'https://tg.amuselabs.com/guardian/date-picker?set=guardian-killer-sudoku-medium&embed=1&idx=1&uid=user-123&darkMode=1',
		);
	});
});

describe('buildAmuseLabsUrl with a puzzleDate', () => {
	it('loads the dated puzzle from the player by id, without idx', () => {
		expect(
			buildAmuseLabsUrl(easyConfig, {
				userId: null,
				darkMode: false,
				puzzleDate: '2026-10-04',
			}),
		).toBe(
			'https://tg.amuselabs.com/guardian/sudoku?id=guardian-sudoku-easy-20261004&set=guardian-sudoku-easy&embed=1&darkMode=0',
		);
	});

	it('gives different URLs for different dates', () => {
		const urlFor = (puzzleDate: string) =>
			buildAmuseLabsUrl(easyConfig, {
				userId: null,
				darkMode: false,
				puzzleDate,
			});
		expect(urlFor('2026-10-04')).not.toBe(urlFor('2026-10-31'));
	});

	it('uses the killer id prefix, which differs from its set', () => {
		const url = new URL(
			buildAmuseLabsUrl(killerConfig, {
				userId: 'user-123',
				darkMode: true,
				puzzleDate: '2026-10-04',
			}),
		);
		expect(url.pathname).toBe('/guardian/sudoku');
		expect(url.searchParams.get('id')).toBe(
			'guardian-ksudoku-medium-20261004',
		);
		expect(url.searchParams.get('set')).toBe(
			'guardian-killer-sudoku-medium',
		);
		expect(url.searchParams.get('uid')).toBe('user-123');
		expect(url.searchParams.get('darkMode')).toBe('1');
		expect(url.searchParams.has('idx')).toBe(false);
	});

	it('uses the wordf player and id prefix for word wheel', () => {
		const url = new URL(
			resolvePuzzleIframeUrl(puzzleConfigs['word-wheel']!, {
				userId: null,
				darkMode: false,
				puzzleDate: '2026-10-04',
			}),
		);
		expect(url.pathname).toBe('/guardian/wordf');
		expect(url.searchParams.get('id')).toBe('guardian-wordwheel-20261004');
	});

	it.each([null, undefined, '', 'not-a-date', '2026-10-4', '20261004'])(
		'falls back to the latest puzzle (idx=1) for puzzleDate %p',
		(puzzleDate) => {
			expect(
				buildAmuseLabsUrl(easyConfig, {
					userId: null,
					darkMode: false,
					puzzleDate,
				}),
			).toBe(
				'https://tg.amuselabs.com/guardian/date-picker?set=guardian-sudoku-easy&embed=1&idx=1&darkMode=0',
			);
		},
	);
});

describe('buildWordiplyUrl', () => {
	it('returns baseUrl unmodified regardless of context', () => {
		expect(
			buildWordiplyUrl(
				{ provider: 'wordiply', baseUrl: 'https://www.wordiply.com/' },
				{ userId: 'user-123', darkMode: true },
			),
		).toBe('https://www.wordiply.com/');
	});

	it('returns baseUrl unmodified when signed out with dark mode off', () => {
		expect(
			buildWordiplyUrl(
				{ provider: 'wordiply', baseUrl: 'https://www.wordiply.com/' },
				{ userId: null, darkMode: false },
			),
		).toBe('https://www.wordiply.com/');
	});
});

describe('resolvePuzzleIframeUrl', () => {
	// Each of these hardcodes and checks a single real registry entry's own,
	// complete, expected real URL independently for both a signed-in/
	// dark-mode-on and a signed-out/dark-mode-off combination, this is
	// deliberately what would have caught a provider-specific mistake early
	// (e.g. the original killer-sudoku bug), rather than testing the
	// dispatch mechanism in the abstract.
	it('resolves sudoku-easy (signed out, dark mode off)', () => {
		expect(
			resolvePuzzleIframeUrl(puzzleConfigs['sudoku-easy']!, {
				userId: null,
				darkMode: false,
			}),
		).toBe(
			'https://tg.amuselabs.com/guardian/date-picker?set=guardian-sudoku-easy&embed=1&idx=1&darkMode=0',
		);
	});

	it('resolves sudoku-medium (signed in, dark mode on)', () => {
		expect(
			resolvePuzzleIframeUrl(puzzleConfigs['sudoku-medium']!, {
				userId: 'user-123',
				darkMode: true,
			}),
		).toBe(
			'https://tg.amuselabs.com/guardian/date-picker?set=guardian-sudoku-medium&embed=1&idx=1&uid=user-123&darkMode=1',
		);
	});

	it('resolves sudoku-hard (signed out, dark mode off)', () => {
		expect(
			resolvePuzzleIframeUrl(puzzleConfigs['sudoku-hard']!, {
				userId: null,
				darkMode: false,
			}),
		).toBe(
			'https://tg.amuselabs.com/guardian/date-picker?set=guardian-sudoku-hard&embed=1&idx=1&darkMode=0',
		);
	});

	it('resolves sudoku-killer to its exact, confirmed real-world URL (signed in, dark mode on)', () => {
		expect(
			resolvePuzzleIframeUrl(puzzleConfigs['sudoku-killer']!, {
				userId: 'user-123',
				darkMode: true,
			}),
		).toBe(
			'https://tg.amuselabs.com/guardian/date-picker?set=guardian-killer-sudoku-medium&embed=1&idx=1&uid=user-123&darkMode=1',
		);
	});

	it('resolves word-wheel (signed out, dark mode off)', () => {
		expect(
			resolvePuzzleIframeUrl(puzzleConfigs['word-wheel']!, {
				userId: null,
				darkMode: false,
			}),
		).toBe(
			'https://tg.amuselabs.com/guardian/date-picker?set=guardian-word-wheel&embed=1&idx=1&darkMode=0',
		);
	});

	it('resolves wordiply to its own explicit base URL regardless of context', () => {
		expect(
			resolvePuzzleIframeUrl(puzzleConfigs.wordiply!, {
				userId: 'user-123',
				darkMode: true,
			}),
		).toBe('https://www.wordiply.com/');
	});

	it('throws for an unrecognised provider (exhaustiveness fallback)', () => {
		expect(() =>
			resolvePuzzleIframeUrl(
				{
					...puzzleConfigs.wordiply!,
					iframe: { provider: 'not-a-real-provider' } as never,
				},
				{ userId: null, darkMode: false },
			),
		).toThrow();
	});
});

describe('MovieGrid game URLs', () => {
	it.each(['film-reveal', 'on-the-ball'])(
		'preserves API provider identity for signed-out %s',
		(slug) => {
			const url = new URL(
				resolvePuzzleIframeUrl(
					puzzleConfigs[slug]!,
					{ userId: null, darkMode: false },
					`https://example.com/${slug}?id=opaque&uid=previous-reader`,
				),
			);
			expect(url.searchParams.get('uid')).toBe('previous-reader');
			expect(url.searchParams.get('id')).toBe('opaque');
		},
	);

	it.each(['film-reveal', 'on-the-ball'])(
		'does not replace API provider identity with the internal account for %s',
		(slug) => {
			const url = new URL(
				resolvePuzzleIframeUrl(
					puzzleConfigs[slug]!,
					{ userId: 'current-reader', darkMode: false },
					`https://example.com/${slug}?id=opaque&uid=previous-reader`,
				),
			);
			expect(url.searchParams.get('uid')).toBe('previous-reader');
			expect(url.searchParams.getAll('uid')).toHaveLength(1);
			expect(url.searchParams.get('id')).toBe('opaque');
		},
	);

	it.each(['film-reveal', 'on-the-ball'])(
		'requires an API URL for %s rather than guessing a vendor URL',
		(slug) => {
			expect(() =>
				resolvePuzzleIframeUrl(puzzleConfigs[slug]!, {
					userId: null,
					darkMode: false,
				}),
			).toThrow('MovieGrid requires an API-provided gameUrl.');
		},
	);

	it.each([
		['film-reveal', false],
		['film-reveal', true],
		['on-the-ball', false],
		['on-the-ball', true],
	] as const)(
		'preserves the API URL for %s with darkMode %s',
		(slug, darkMode) => {
			const url = new URL(
				resolvePuzzleIframeUrl(
					puzzleConfigs[slug]!,
					{ userId: 'reader', darkMode, puzzleDate: '2026-10-28' },
					`https://example.com/${slug}/opaque-id?token=keep&darkMode=old`,
				),
			);
			expect(url.pathname).toBe(`/${slug}/opaque-id`);
			expect(Object.fromEntries(url.searchParams)).toEqual({
				token: 'keep',
				darkMode: darkMode ? '1' : '0',
				platform: 'web',
			});
		},
	);
});

describe('API game URLs', () => {
	it('preserves the opaque puzzle id and provider parameters', () => {
		const url = new URL(
			resolvePuzzleIframeUrl(
				puzzleConfigs['sudoku-easy']!,
				{
					userId: 'reader',
					darkMode: true,
					puzzleDate: '2026-09-26',
				},
				'https://tg.amuselabs.com/guardian/date-picker?set=api-series&id=opaque-id&embed=1&token=keep&uid=api-user',
			),
		);
		expect(Object.fromEntries(url.searchParams)).toEqual({
			set: 'api-series',
			id: 'opaque-id',
			embed: '1',
			token: 'keep',
			uid: 'api-user',
			darkMode: '1',
		});
	});

	it.each([
		['sudoku-easy', '/guardian/sudoku'],
		['sudoku-killer', '/guardian/sudoku'],
		['word-wheel', '/guardian/wordf'],
	])(
		'opens %s in the player, not through the picker and its list',
		(slug, pathname) => {
			const resolve = (gameUrl: string) =>
				new URL(
					resolvePuzzleIframeUrl(
						puzzleConfigs[slug]!,
						{ userId: null, darkMode: false },
						gameUrl,
					),
				).pathname;
			expect(
				resolve(
					'https://tg.amuselabs.com/guardian/date-picker?id=opaque',
				),
			).toBe(pathname);
			// Already a player URL.
			expect(
				resolve(`https://tg.amuselabs.com${pathname}?id=opaque`),
			).toBe(pathname);
			// Only the picker can resolve "latest" without an id.
			expect(
				resolve('https://tg.amuselabs.com/guardian/date-picker?idx=1'),
			).toBe('/guardian/date-picker');
		},
	);

	it('preserves the API identity when signed out', () => {
		const url = new URL(
			resolvePuzzleIframeUrl(
				puzzleConfigs['word-wheel']!,
				{ userId: null, darkMode: false },
				'https://tg.amuselabs.com/guardian/date-picker?id=opaque&uid=api-user',
			),
		);
		expect(url.searchParams.get('uid')).toBe('api-user');
		expect(url.searchParams.get('id')).toBe('opaque');
	});

	it('does not add a session identity when the API URL has no uid', () => {
		const url = new URL(
			resolvePuzzleIframeUrl(
				puzzleConfigs['sudoku-easy']!,
				{ userId: 'reader', darkMode: false },
				'https://tg.amuselabs.com/guardian/date-picker?id=opaque',
			),
		);
		expect(url.searchParams.has('uid')).toBe(false);
	});

	it('leaves Wordiply provider parameters unchanged', () => {
		const url = 'https://www.wordiply.com/?game=from-api';
		expect(
			resolvePuzzleIframeUrl(
				puzzleConfigs.wordiply!,
				{ userId: 'reader', darkMode: true },
				url,
			),
		).toBe(url);
	});
});

describe('PZLR game URLs', () => {
	const apiUrl =
		'https://game.puzzlr.net/?game=color-connect&game-tenant=theguardian&game-level=mwnquk4l-zfvnaof&game-user-id=api-player';

	it.each(['wordbox', 'colour-connect-easy'])(
		'moves %s to the iframe embed and keeps the API identity',
		(slug) => {
			const url = new URL(
				resolvePuzzleIframeUrl(
					puzzleConfigs[slug]!,
					{ userId: 'current-reader', darkMode: false },
					apiUrl,
				),
			);
			expect(url.origin + url.pathname).toBe(
				'https://game.puzzlr.net/iframe',
			);
			expect(url.searchParams.get('game')).toBe('color-connect');
			expect(url.searchParams.get('game-tenant')).toBe('theguardian');
			expect(url.searchParams.get('game-level')).toBe('mwnquk4l-zfvnaof');
			expect(url.searchParams.getAll('game-user-id')).toEqual([
				'api-player',
			]);
		},
	);

	it.each([
		[false, 'false'],
		[true, 'true'],
	])('sets game-dark for darkMode %s', (darkMode, expected) => {
		const url = new URL(
			resolvePuzzleIframeUrl(
				puzzleConfigs.wordbox!,
				{ userId: null, darkMode },
				apiUrl,
			),
		);
		expect(url.searchParams.get('game-dark')).toBe(expected);
		expect(url.searchParams.has('darkMode')).toBe(false);
	});

	it('requires an API URL rather than guessing a vendor URL', () => {
		expect(() =>
			resolvePuzzleIframeUrl(puzzleConfigs.wordbox!, {
				userId: null,
				darkMode: false,
			}),
		).toThrow('PZLR requires an API-provided gameUrl.');
	});
});
