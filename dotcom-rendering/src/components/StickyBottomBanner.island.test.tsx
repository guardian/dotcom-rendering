import { render, waitFor } from '@testing-library/react';
import { getAlreadyVisitedCount } from '../lib/alreadyVisited';
import { buildBrazeBannersSystemConfig } from '../lib/braze/BrazeBannersSystem';
import { getBrazeMetaFromUrlFragment } from '../lib/braze/forceBrazeMessage';
import { pickMessage } from '../lib/messagePicker';
import { useAB } from '../lib/useAB';
import type { TagType } from '../types/tag';
import { ConfigProvider } from './ConfigContext';
import { isInUsStateForAbTest } from './marketing/lib/consentBannerTest';
import type * as BrazeBannerModule from './StickyBottomBanner/BrazeBanner';
import { canShowBrazeBanner } from './StickyBottomBanner/BrazeBanner';
import { canShowSignInGatePortal } from './StickyBottomBanner/SignInGatePortal';
import { StickyBottomBanner } from './StickyBottomBanner.island';

jest.mock('../lib/messagePicker', () => ({
	pickMessage: jest.fn(),
}));

jest.mock('../lib/braze/forceBrazeMessage', () => ({
	getBrazeMetaFromUrlFragment: jest.fn(),
}));

jest.mock('../lib/useAuthStatus', () => ({
	useIsSignedIn: jest.fn().mockReturnValue(false),
	useAuthStatus: jest.fn().mockReturnValue({ kind: 'SignedOut' }),
}));

jest.mock('../lib/useCountryCode', () => ({
	useCountryCode: jest.fn().mockReturnValue('GB'),
}));

jest.mock('../lib/usePageViewId', () => ({
	usePageViewId: jest.fn().mockReturnValue('test-page-view-id'),
}));

jest.mock('../lib/articleCount', () => ({
	getArticleCounts: jest.fn().mockResolvedValue(undefined),
}));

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

jest.mock('../lib/braze/BrazeBannersSystem', () => ({
	buildBrazeBannersSystemConfig: jest.fn().mockReturnValue({
		candidate: {
			id: 'braze-banners-system',
			canShow: jest.fn().mockResolvedValue({ show: false }),
			show: jest.fn(),
		},
		timeoutMillis: null,
	}),
	BrazeBannersSystemPlacementId: { Banner: 'Banner' },
}));

jest.mock('@guardian/consent-manager', () => ({
	cmp: {
		willShowPrivacyMessage: jest.fn().mockResolvedValue(false),
	},
}));

jest.mock('./StickyBottomBanner/ReaderRevenueBanner', () => ({
	canShowRRBanner: jest.fn().mockResolvedValue({ show: false }),
	ReaderRevenueBanner: () => null,
}));

jest.mock('./StickyBottomBanner/BrazeBanner', () => ({
	canShowBrazeBanner: jest.fn().mockResolvedValue({ show: false }),
	BrazeBanner: () => null,
}));

jest.mock('./StickyBottomBanner/SignInGatePortal', () => ({
	canShowSignInGatePortal: jest.fn().mockResolvedValue({ show: false }),
	SignInGatePortal: () => null,
}));

jest.mock('../lib/alreadyVisited', () => ({
	getAlreadyVisitedCount: jest.fn().mockReturnValue(0),
}));

jest.mock('./marketing/lib/consentBannerTest', () => ({
	isInUsStateForAbTest: jest.fn().mockReturnValue(false),
}));

const defaultProps = {
	contentType: 'Article',
	sectionId: 'news',
	tags: [] as TagType[],
	isPaidContent: false,
	isPreview: false,
	shouldHideReaderRevenue: false,
	isMinuteArticle: false,
	isSensitive: false,
	contributionsServiceUrl: 'https://contributions.example.com',
	idApiUrl: 'https://idapi.example.com',
	pageId: 'test/article',
	remoteBannerSwitch: true,
};

const renderStickyBottomBanner = (props: Partial<typeof defaultProps> = {}) =>
	render(
		<ConfigProvider
			value={{
				renderingTarget: 'Web',
				darkModeAvailable: false,
				assetOrigin: '/',
				editionId: 'UK',
			}}
		>
			<StickyBottomBanner {...defaultProps} {...props} />
		</ConfigProvider>,
	);

const mockPickMessage = jest.mocked(pickMessage);
const mockUseAB = jest.mocked(useAB);
const mockIsInUsState = jest.mocked(isInUsStateForAbTest);
const mockGetAlreadyVisitedCount = jest.mocked(getAlreadyVisitedCount);

describe('StickyBottomBanner', () => {
	afterEach(() => {
		jest.clearAllMocks();
	});

	it.each([
		{ pageId: 'film/naza', show: false },
		{ pageId: 'film/naza-other', show: true },
	])(
		'checks page ID $pageId before showing a forced Braze banner',
		async ({ pageId, show }) => {
			const forceMessage = jest.mocked(getBrazeMetaFromUrlFragment);
			forceMessage.mockReturnValue({
				dataFromBraze: {},
				logImpressionWithBraze: jest.fn(),
				logButtonClickWithBraze: jest.fn(),
			});
			const actualBanner = jest.requireActual<typeof BrazeBannerModule>(
				'./StickyBottomBanner/BrazeBanner',
			);
			jest.mocked(canShowBrazeBanner).mockImplementationOnce(
				actualBanner.canShowBrazeBanner,
			);
			mockPickMessage.mockResolvedValue({ type: 'NoMessageSelected' });

			renderStickyBottomBanner({ pageId });
			await waitFor(() => expect(mockPickMessage).toHaveBeenCalled());

			const candidate = mockPickMessage.mock.calls[0]![0].candidates.find(
				(config) => config.candidate.id === 'braze-banner',
			);
			expect(candidate).toBeDefined();
			await expect(candidate!.candidate.canShow()).resolves.toMatchObject(
				{
					show,
				},
			);
			expect(forceMessage).toHaveBeenCalledTimes(show ? 1 : 0);
		},
	);

	it('passes the full content context to every Braze eligibility check', async () => {
		mockPickMessage.mockResolvedValue({ type: 'NoMessageSelected' });
		const tags = [{ id: 'film/film', type: 'Keyword', title: 'Film' }];
		const expectedContext = {
			contentType: 'Article',
			tags,
			pageId: 'test/article',
			sectionId: 'news',
		};

		renderStickyBottomBanner({ tags });
		await waitFor(() => expect(mockPickMessage).toHaveBeenCalled());

		expect(buildBrazeBannersSystemConfig).toHaveBeenCalledWith(
			'braze-banners-system_StickyBottomBanner',
			'Banner',
			null,
			'https://idapi.example.com',
			false,
			expectedContext,
			undefined,
		);
		const candidate = mockPickMessage.mock.calls[0]![0].candidates.find(
			(config) => config.candidate.id === 'braze-banner',
		);
		await candidate!.candidate.canShow();
		expect(canShowBrazeBanner).toHaveBeenCalledWith(
			expect.anything(),
			{ section: 'news' },
			false,
			expectedContext,
		);
	});

	it('renders the SelectedMessage component when pickMessage resolves with MessageSelected', async () => {
		mockPickMessage.mockResolvedValue({
			type: 'MessageSelected',
			messageId: 'reader-revenue-banner',
			SelectedMessage: () => (
				<div data-testid="banner-message">Banner content</div>
			),
		});

		const { findByTestId } = renderStickyBottomBanner();

		expect(await findByTestId('banner-message')).toBeInTheDocument();
	});

	it('renders nothing when pickMessage resolves with NoMessageSelected', async () => {
		mockPickMessage.mockResolvedValue({
			type: 'NoMessageSelected',
		});

		const { container } = renderStickyBottomBanner();

		await waitFor(() => {
			expect(mockPickMessage).toHaveBeenCalled();
		});

		expect(container.firstChild).toBeNull();
	});

	it('dispatches banner:none event when pickMessage resolves with NoMessageSelected', async () => {
		mockPickMessage.mockResolvedValue({
			type: 'NoMessageSelected',
		});

		const dispatchEventSpy = jest.spyOn(document, 'dispatchEvent');

		renderStickyBottomBanner();

		await waitFor(() => {
			expect(dispatchEventSpy).toHaveBeenCalledWith(
				expect.objectContaining({ type: 'banner:none' }),
			);
		});
	});

	it('dispatches banner:sign-in-gate event when the sign-in gate is the selected message', async () => {
		mockPickMessage.mockResolvedValue({
			type: 'MessageSelected',
			messageId: 'sign-in-gate-portal',
			SelectedMessage: () => null,
		});

		const dispatchEventSpy = jest.spyOn(document, 'dispatchEvent');

		renderStickyBottomBanner();

		await waitFor(() => {
			expect(dispatchEventSpy).toHaveBeenCalledWith(
				expect.objectContaining({ type: 'banner:sign-in-gate' }),
			);
		});
	});

	it('does not dispatch banner:sign-in-gate for other selected messages', async () => {
		mockPickMessage.mockResolvedValue({
			type: 'MessageSelected',
			messageId: 'reader-revenue-banner',
			SelectedMessage: () => (
				<div data-testid="banner-message">Banner</div>
			),
		});

		const dispatchEventSpy = jest.spyOn(document, 'dispatchEvent');

		const { findByTestId } = renderStickyBottomBanner();

		await findByTestId('banner-message');

		const signInGateEvents = dispatchEventSpy.mock.calls.filter(
			([event]) => event.type === 'banner:sign-in-gate',
		);
		expect(signInGateEvents).toHaveLength(0);
	});

	it('excludes readerRevenue from candidates when in consent banner test, in US state, and first pageview', async () => {
		mockUseAB.mockReturnValue({
			isUserInTestGroup: (testId: string, variant: string) =>
				testId === 'identity-and-trust-consent-rr-banner-us' &&
				variant === 'variant-2',
		} as ReturnType<typeof useAB>);
		mockIsInUsState.mockReturnValue(true);
		mockGetAlreadyVisitedCount.mockReturnValue(1);
		mockPickMessage.mockResolvedValue({ type: 'NoMessageSelected' });

		renderStickyBottomBanner();

		await waitFor(() => {
			expect(mockPickMessage).toHaveBeenCalled();
		});

		const candidateIds = mockPickMessage.mock.calls[0]![0].candidates.map(
			(c) => c.candidate.id,
		);
		expect(candidateIds).not.toContain('reader-revenue-banner');
	});

	it('includes readerRevenue in candidates when not in consent banner test', async () => {
		mockUseAB.mockReturnValue(undefined);
		mockIsInUsState.mockReturnValue(false);
		mockGetAlreadyVisitedCount.mockReturnValue(0);
		mockPickMessage.mockResolvedValue({ type: 'NoMessageSelected' });

		renderStickyBottomBanner();

		await waitFor(() => {
			expect(mockPickMessage).toHaveBeenCalled();
		});

		const candidateIds = mockPickMessage.mock.calls[0]![0].candidates.map(
			(c) => c.candidate.id,
		);
		expect(candidateIds).toContain('reader-revenue-banner');
	});

	it('passes the country to the sign-in gate candidate', async () => {
		mockUseAB.mockReturnValue(undefined);
		mockIsInUsState.mockReturnValue(false);
		mockGetAlreadyVisitedCount.mockReturnValue(0);
		// Invoke the candidates' canShow so the (mocked) sign-in gate portal
		// receives its props, then resolve with no message.
		mockPickMessage.mockImplementation(async (config) => {
			await Promise.all(
				config.candidates.map((candidateConfig) =>
					candidateConfig.candidate.canShow().catch(() => undefined),
				),
			);
			return { type: 'NoMessageSelected' };
		});

		renderStickyBottomBanner();

		await waitFor(() => {
			expect(canShowSignInGatePortal).toHaveBeenCalled();
		});

		expect(canShowSignInGatePortal).toHaveBeenCalledWith(
			expect.objectContaining({
				countryCode: 'GB',
			}),
		);
	});
});
