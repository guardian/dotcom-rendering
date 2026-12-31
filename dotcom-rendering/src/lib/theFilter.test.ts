import {
	hasFilterTag,
	isFilterPageId,
	isRepublished,
	shouldDisableFilterStrikethrough,
} from './theFilter';

describe('isFilterPageId', () => {
	it('returns true for a UK Filter article pageId', () => {
		expect(
			isFilterPageId(
				'thefilter/2026/jul/02/jess-cartner-morleys-july-style-essentials-2026',
			),
		).toBe(true);
	});

	it('returns true for a US Filter article pageId', () => {
		expect(
			isFilterPageId(
				'thefilter-us/2025/dec/27/best-wine-subscriptions-us',
			),
		).toBe(true);
	});

	it('returns false for a non-Filter pageId', () => {
		expect(
			isFilterPageId('technology/2026/jan/01/some-other-article'),
		).toBe(false);
	});

	it('returns false for a pageId that merely contains "thefilter" mid-string', () => {
		expect(
			isFilterPageId('lifestyle/thefilter-mentioned/some-article'),
		).toBe(false);
	});
});

describe('hasFilterTag', () => {
	it('returns true for the UK Filter series tag', () => {
		expect(
			hasFilterTag([
				{ id: 'lifeandstyle/lifeandstyle' },
				{ id: 'thefilter/series/the-filter' },
			]),
		).toBe(true);
	});

	it('returns true for the US Filter series tag', () => {
		expect(hasFilterTag([{ id: 'thefilter-us/series/thefilter-us' }])).toBe(
			true,
		);
	});

	it('returns true for the UK Filter commissioning desk', () => {
		expect(
			hasFilterTag([{ id: 'tracking/commissioningdesk/the-filter' }]),
		).toBe(true);
	});

	it('returns true for the US Filter commissioning desk', () => {
		expect(
			hasFilterTag([{ id: 'tracking/commissioningdesk/filter-us' }]),
		).toBe(true);
	});

	it('returns false when there is no Filter series or desk tag', () => {
		expect(
			hasFilterTag([
				{ id: 'technology/technology' },
				{ id: 'tracking/commissioningdesk/newsletters' },
			]),
		).toBe(false);
	});

	it('returns false for no tags', () => {
		expect(hasFilterTag([])).toBe(false);
	});
});

describe('shouldDisableFilterStrikethrough', () => {
	it.each([
		['UK series off', ['thefilter/series/the-filter'], false, true, true],
		[
			'UK desk on',
			['tracking/commissioningdesk/the-filter'],
			true,
			false,
			false,
		],
		[
			'US series on',
			['thefilter-us/series/thefilter-us'],
			false,
			true,
			false,
		],
		[
			'US desk off',
			['tracking/commissioningdesk/filter-us'],
			true,
			false,
			true,
		],
		['unknown', [], true, true, true],
		['unrelated tag', ['technology/technology'], true, true, true],
		[
			'conflicting regions',
			[
				'thefilter/series/the-filter',
				'tracking/commissioningdesk/filter-us',
			],
			true,
			true,
			true,
		],
	])('%s', (_description, ids, uk, us, expected) => {
		expect(
			shouldDisableFilterStrikethrough(
				ids.map((id) => ({ id })),
				{ affiliateStrikethroughUk: uk, affiliateStrikethroughUs: us },
			),
		).toBe(expected);
	});

	it('disables strikethrough when a market switch is unavailable', () => {
		expect(
			shouldDisableFilterStrikethrough(
				[{ id: 'thefilter-us/series/thefilter-us' }],
				{},
			),
		).toBe(true);
	});
});

describe('isRepublished', () => {
	it('returns true when first and latest publication dates differ', () => {
		expect(
			isRepublished('2025-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
		).toBe(true);
	});

	it('returns false when first and latest publication dates match', () => {
		expect(
			isRepublished('2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
		).toBe(false);
	});

	it('returns false when the first publication date is missing', () => {
		expect(isRepublished(undefined, '2026-01-01T00:00:00Z')).toBe(false);
	});
});
