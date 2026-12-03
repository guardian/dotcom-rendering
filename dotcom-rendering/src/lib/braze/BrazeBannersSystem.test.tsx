import type { Banner } from '@braze/web-sdk';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ConfigProvider } from '../../components/ConfigContext';
import {
	BrazeBannersSystemDisplay,
	BrazeBannersSystemPlacementId,
	canShowBrazeBannersSystem,
	getPagePlacements,
	isPlacementStale,
	refreshBanners,
} from './BrazeBannersSystem';
import type { BrazeInstance } from './initialiseBraze';
import type { BrazeContentContext } from './suppressBrazeContent';

const makeContentContext = (
	overrides: Partial<BrazeContentContext> = {},
): BrazeContentContext => ({
	contentType: 'Article',
	tags: [],
	pageId: 'test/article',
	sectionId: 'news',
	...overrides,
});

jest.mock('../useAuthStatus', () => ({
	useAuthStatus: () => ({ kind: 'SignedOut' }),
}));

jest.mock('../useIsInView', () => ({
	useIsInView: () => [false, jest.fn()],
}));

jest.mock('../../client/ophan/ophan', () => ({
	submitComponentEvent: jest.fn(),
}));

/**
 * `isDevelopmentDomain()` (`BrazeBannersSystem.tsx`) checks
 * `window.location.hostname` against a hardcoded list that includes
 * "localhost" - jsdom's default test hostname - so `brazeBannersSystemLogger`'s
 * `log`/`info`/`warn` calls fire real, verbose `console.*` output on every
 * test in this file, as if running on a real dev domain. Overridden here to
 * a real production hostname instead, so this suite exercises the same
 * (silent) logging behaviour the code actually has outside development -
 * not a change to production behaviour, and not console suppression: a
 * genuine `console.error` (e.g. from `brazeBannersSystemLogger.error`,
 * which isn't gated by `isDevelopmentDomain()` at all) still prints here,
 * same as any other test in this codebase.
 */
beforeEach(() => {
	Object.defineProperty(window, 'location', {
		value: { hostname: 'www.theguardian.com' },
		writable: true,
	});
});

afterEach(() => {
	jest.restoreAllMocks();
});

const makeBraze = (requestBannersRefresh = jest.fn()): BrazeInstance =>
	({ requestBannersRefresh }) as unknown as BrazeInstance;

const makeBanner = (
	placementId = BrazeBannersSystemPlacementId.Banner,
): Banner =>
	({
		placementId,
		html: '<div class="bz-banner"></div>',
		properties: {},
		getStringProperty: jest.fn(() => null),
		getBooleanProperty: jest.fn((key: string) =>
			key === 'wrapperModeEnabled' ? true : null,
		),
	}) as unknown as Banner;

describe('Braze Banner placement refreshes', () => {
	afterEach(() => {
		document.body.innerHTML = '';
		jest.useRealTimers();
	});

	it('requests only placements represented by islands on the page', () => {
		document.body.innerHTML = `
			<gu-island name="StickyBottomBanner"></gu-island>
			<gu-island name="FeastContextualNudge"></gu-island>
		`;

		expect(getPagePlacements()).toEqual([
			BrazeBannersSystemPlacementId.Banner,
			BrazeBannersSystemPlacementId.FeastContextualNudge1,
			BrazeBannersSystemPlacementId.FeastContextualNudge2,
			BrazeBannersSystemPlacementId.FeastContextualNudge3,
			BrazeBannersSystemPlacementId.FeastContextualNudge4,
			BrazeBannersSystemPlacementId.FeastContextualNudge5,
		]);
	});

	it('distinguishes a successful refresh with no banner from a failed refresh', async () => {
		const placement = BrazeBannersSystemPlacementId.Banner;
		const request = jest
			.fn()
			.mockImplementationOnce(
				(_ids: string[], _success: () => void, error: () => void) =>
					error(),
			)
			.mockImplementationOnce((_ids: string[], success: () => void) =>
				success(),
			);
		const braze = makeBraze(request);

		await refreshBanners(braze, [placement]);
		expect(isPlacementStale(placement)).toBe(true);

		await refreshBanners(braze, [placement]);
		expect(isPlacementStale(placement)).toBe(false);
		expect(request).toHaveBeenCalledWith(
			expect.arrayContaining([placement]),
			expect.any(Function),
			expect.any(Function),
		);
	});

	it('marks both Feast and Designable placements stale when a refresh fails', async () => {
		const placements = [
			BrazeBannersSystemPlacementId.Banner,
			BrazeBannersSystemPlacementId.EndOfArticle,
		] as const;
		const braze = makeBraze(
			jest.fn((_ids: string[], _success: () => void, error: () => void) =>
				error(),
			),
		);

		await refreshBanners(braze, [...placements]);

		expect(isPlacementStale(placements[0])).toBe(true);
		expect(isPlacementStale(placements[1])).toBe(true);
	});

	it('marks a placement stale on timeout, then fresh after a late success', async () => {
		jest.useFakeTimers();
		const placement = BrazeBannersSystemPlacementId.EndOfArticle;
		let completeRefresh: (() => void) | undefined;
		const braze = makeBraze(
			jest.fn((_ids: string[], success: () => void) => {
				completeRefresh = success;
			}),
		);

		const refresh = refreshBanners(braze, [placement]);
		jest.advanceTimersByTime(2000);
		await refresh;
		expect(isPlacementStale(placement)).toBe(true);

		completeRefresh?.();
		expect(isPlacementStale(placement)).toBe(false);
	});

	it('does not read a cached banner for a stale Designable placement', async () => {
		const placement = BrazeBannersSystemPlacementId.Banner;
		const getBanner = jest.fn(() => makeBanner(placement));
		const braze = {
			...makeBraze(
				jest.fn(
					(_ids: string[], _success: () => void, error: () => void) =>
						error(),
				),
			),
			getBanner,
		} as BrazeInstance;
		await refreshBanners(braze, [placement]);

		await expect(
			canShowBrazeBannersSystem(
				'test-banner',
				braze,
				placement,
				false,
				makeContentContext(),
			),
		).resolves.toEqual({ show: false });
		expect(getBanner).not.toHaveBeenCalled();
	});
});

describe('Braze Banner eligibility suppression', () => {
	it.each([
		BrazeBannersSystemPlacementId.Banner,
		BrazeBannersSystemPlacementId.EndOfArticle,
	])(
		'suppresses the %s placement without reading a banner when article has suppressed tag',
		async (placement) => {
			const getBanner = jest.fn(() => makeBanner(placement));
			const braze = {
				...makeBraze(
					jest.fn((_ids: string[], success: () => void) => success()),
				),
				getBanner,
			} as BrazeInstance;
			await refreshBanners(braze, [placement]);
			expect(isPlacementStale(placement)).toBe(false);
			const tags = [
				{ id: 'film/film', type: 'Keyword', title: 'Film' },
				{ id: 'film/naza', type: 'Keyword', title: 'Naza' },
			];

			await expect(
				canShowBrazeBannersSystem(
					'test',
					braze,
					placement,
					false,
					makeContentContext({ tags }),
				),
			).resolves.toEqual({ show: false });
			expect(getBanner).not.toHaveBeenCalled();
		},
	);

	it.each([
		BrazeBannersSystemPlacementId.Banner,
		BrazeBannersSystemPlacementId.EndOfArticle,
	])(
		'suppresses the %s placement without reading a banner when pageId is suppressed',
		async (placement) => {
			const getBanner = jest.fn(() => makeBanner(placement));
			const braze = {
				...makeBraze(
					jest.fn((_ids: string[], success: () => void) => success()),
				),
				getBanner,
			} as BrazeInstance;
			await refreshBanners(braze, [placement]);
			expect(isPlacementStale(placement)).toBe(false);
			const tags = [
				{
					id: 'film/documentary',
					type: 'Keyword',
					title: 'Documentary',
				},
			];

			await expect(
				canShowBrazeBannersSystem(
					'test',
					braze,
					placement,
					false,
					makeContentContext({ tags, pageId: 'film/naza' }),
				),
			).resolves.toEqual({ show: false });
			expect(getBanner).not.toHaveBeenCalled();
		},
	);

	it('allows a banner when neither tag nor pageId is suppressed', async () => {
		const placement = BrazeBannersSystemPlacementId.Banner;
		const banner = makeBanner(placement);
		const getBanner = jest.fn(() => banner);
		const braze = {
			...makeBraze(
				jest.fn((_ids: string[], success: () => void) => success()),
			),
			getBanner,
		} as BrazeInstance;
		await refreshBanners(braze, [placement]);

		await expect(
			canShowBrazeBannersSystem(
				'test',
				braze,
				placement,
				false,
				makeContentContext({
					tags: [
						{
							id: 'film/documentary',
							type: 'Keyword',
							title: 'Documentary',
						},
					],
					pageId: 'uk',
				}),
			),
		).resolves.toMatchObject({ show: true, meta: { banner } });
		expect(getBanner).toHaveBeenCalledWith(placement);
	});
});

describe('Braze Banner dismissal', () => {
	it('logs an SDK dismissal and existing analytics when the wrapper is closed', async () => {
		const banner = makeBanner();
		const braze = {
			insertBanner: jest.fn(),
			dismissBanner: jest.fn(() => true),
			logBannerClick: jest.fn(),
			logCustomEvent: jest.fn(),
			logBannerImpressions: jest.fn(),
		} as unknown as BrazeInstance;

		render(
			<ConfigProvider
				value={{
					renderingTarget: 'Web',
					darkModeAvailable: false,
					assetOrigin: '/',
					editionId: 'UK',
				}}
			>
				<BrazeBannersSystemDisplay
					meta={{ id: 'test-banner', braze, banner }}
					idApiUrl="https://id.test"
					stage="CODE"
				/>
			</ConfigProvider>,
		);

		const closeButton = await screen.findByRole('button', {
			name: 'Close banner',
		});
		fireEvent.click(closeButton);

		expect(braze.dismissBanner).toHaveBeenCalledWith(banner);
		expect(braze.logBannerClick).toHaveBeenCalledWith(
			banner,
			'dismiss_button',
		);
		expect(braze.logCustomEvent).toHaveBeenCalledWith(
			'braze_banner_dismissed',
			{ placementId: banner.placementId },
		);
		await waitFor(() =>
			expect(
				screen.queryByRole('button', { name: 'Close banner' }),
			).not.toBeInTheDocument(),
		);
	});

	it('ignores dismissal messages from another origin', async () => {
		const banner = makeBanner();
		const braze = {
			insertBanner: jest.fn(),
			dismissBanner: jest.fn(),
			logBannerClick: jest.fn(),
			logCustomEvent: jest.fn(),
			logBannerImpressions: jest.fn(),
		} as unknown as BrazeInstance;

		render(
			<ConfigProvider
				value={{
					renderingTarget: 'Web',
					darkModeAvailable: false,
					assetOrigin: '/',
					editionId: 'UK',
				}}
			>
				<BrazeBannersSystemDisplay
					meta={{ id: 'test-banner', braze, banner }}
					idApiUrl="https://id.test"
					stage="CODE"
				/>
			</ConfigProvider>,
		);

		await screen.findByRole('button', { name: 'Close banner' });
		window.dispatchEvent(
			new MessageEvent('message', {
				origin: 'https://attacker.example',
				data: { type: 'BRAZE_BANNERS_SYSTEM:DISMISS_BANNER' },
			}),
		);

		expect(braze.dismissBanner).not.toHaveBeenCalled();
	});
});
