import type { AccessToken, IDToken } from '@guardian/identity-auth';
import { act, fireEvent, render } from '@testing-library/react';
import type { ReactElement } from 'react';
import type { CustomIdTokenClaims, SignedIn } from '../lib/identity';
import { ConfigProvider } from './ConfigContext';
import { TopBar } from './TopBar.island';
import { TopBarMyAccount } from './TopBarMyAccount';

jest.mock('../lib/useBraze', () => ({
	useBraze: () => ({
		brazeCards: undefined,
	}),
}));

jest.mock('../static/icons/profile.svg', () => () => (
	<svg data-testid="profile-icon" />
));

jest.mock('../lib/useAuthStatus', () => ({
	useAuthStatus: () => ({ kind: 'SignedOut' }),
}));

jest.mock('../lib/useHydrated', () => ({
	useHydrated: () => true,
}));

jest.mock('../lib/usePageViewId', () => ({
	usePageViewId: () => 'page-view-id',
}));

jest.mock('../lib/newsletterSubscriptionCache', () => ({
	clearSubscriptionCache: jest.fn(),
}));

jest.mock('./TopBarSupport.island', () => ({
	TopBarSupport: ({
		onShowSignInTextOnMobileChange,
	}: {
		onShowSignInTextOnMobileChange: (show: boolean) => void;
	}) => (
		<button
			type="button"
			onClick={() => onShowSignInTextOnMobileChange(false)}
		>
			Select treatment
		</button>
	),
}));

const renderWithConfig = (component: ReactElement) =>
	render(
		<ConfigProvider
			value={{
				renderingTarget: 'Web',
				darkModeAvailable: false,
				assetOrigin: '/',
				editionId: 'UK',
			}}
		>
			{component}
		</ConfigProvider>,
	);

const signedInAuthStatus: SignedIn = {
	kind: 'SignedIn',
	accessToken: {
		accessToken: 'access-token',
	} as AccessToken<never>,
	idToken: {
		claims: {
			legacy_identity_id: 'user-id',
		},
	} as IDToken<CustomIdTokenClaims>,
};

describe('TopBarMyAccount', () => {
	it('renders a signed-out control with an accessible sign-in name', () => {
		const { getByRole } = renderWithConfig(
			<TopBarMyAccount
				mmaUrl="https://manage.example.com"
				idUrl="https://profile.example.com"
				discussionApiUrl="https://discussion.example.com"
				idApiUrl="https://id.example.com"
				authStatus={{ kind: 'SignedOut' }}
				showSignInTextOnMobile={false}
			/>,
		);

		const signInLink = getByRole('link', { name: 'Sign in' });

		expect(signInLink).toHaveAttribute('aria-label', 'Sign in');
	});

	describe('TopBar sign-in fallback', () => {
		beforeEach(() => {
			jest.useFakeTimers();
			jest.spyOn(console, 'warn').mockImplementation(() => undefined);
		});

		afterEach(() => {
			jest.restoreAllMocks();
			jest.useRealTimers();
		});

		const renderTopBar = (showReaderRevenueLinks = true) =>
			renderWithConfig(
				<TopBar
					editionId="UK"
					discussionApiUrl="https://discussion.example.com"
					idApiUrl="https://id.example.com"
					contributionsServiceUrl="https://contributions.example.com"
					showReaderRevenueLinks={showReaderRevenueLinks}
				/>,
			);

		it('shows text immediately when reader revenue links are disabled', () => {
			const { getByRole } = renderTopBar(false);
			expect(getByRole('link', { name: 'Sign in' })).not.toHaveAttribute(
				'aria-label',
			);
		});

		it('shows text after the timeout and applies a late treatment decision', () => {
			const { getByRole, queryByRole } = renderTopBar();

			act(() => {
				jest.advanceTimersByTime(1999);
			});
			expect(
				queryByRole('link', { name: 'Sign in' }),
			).not.toBeInTheDocument();

			act(() => {
				jest.advanceTimersByTime(1);
			});
			expect(getByRole('link', { name: 'Sign in' })).not.toHaveAttribute(
				'aria-label',
			);
			expect(console.warn).toHaveBeenCalledWith(
				'Support header timed out; showing sign-in text.',
			);

			fireEvent.click(getByRole('button', { name: 'Select treatment' }));
			expect(getByRole('link', { name: 'Sign in' })).toHaveAttribute(
				'aria-label',
				'Sign in',
			);
		});

		it('does not replace a timely treatment decision with the fallback', () => {
			const { getByRole } = renderTopBar();

			fireEvent.click(getByRole('button', { name: 'Select treatment' }));
			act(() => {
				jest.advanceTimersByTime(2000);
			});

			expect(getByRole('link', { name: 'Sign in' })).toHaveAttribute(
				'aria-label',
				'Sign in',
			);
			expect(console.warn).not.toHaveBeenCalled();
		});

		it('clears the fallback timer on unmount', () => {
			const { unmount } = renderTopBar();
			unmount();

			act(() => {
				jest.advanceTimersByTime(2000);
			});
			expect(console.warn).not.toHaveBeenCalled();
		});
	});

	it('hides the sign-in control until it is ready', () => {
		const { queryByRole } = renderWithConfig(
			<TopBarMyAccount
				mmaUrl="https://manage.example.com"
				idUrl="https://profile.example.com"
				discussionApiUrl="https://discussion.example.com"
				idApiUrl="https://id.example.com"
				authStatus={{ kind: 'SignedOut' }}
				showSignInTextOnMobile={false}
				isSignInReady={false}
			/>,
		);

		expect(
			queryByRole('link', { name: 'Sign in' }),
		).not.toBeInTheDocument();
	});

	it('shows the sign-in text when the fallback is enabled', () => {
		const { getByRole } = renderWithConfig(
			<TopBarMyAccount
				mmaUrl="https://manage.example.com"
				idUrl="https://profile.example.com"
				discussionApiUrl="https://discussion.example.com"
				idApiUrl="https://id.example.com"
				authStatus={{ kind: 'SignedOut' }}
				showSignInTextOnMobile={true}
				isSignInReady={true}
			/>,
		);

		expect(getByRole('link', { name: 'Sign in' })).toHaveTextContent(
			'Sign in',
		);
	});

	it('shows the signed-in label and opens the menu when the icon is clicked', () => {
		const { getByRole, getByTestId } = renderWithConfig(
			<TopBarMyAccount
				mmaUrl="https://manage.example.com"
				idUrl="https://profile.example.com"
				discussionApiUrl="https://discussion.example.com"
				idApiUrl="https://id.example.com"
				authStatus={signedInAuthStatus}
				showSignInTextOnMobile={false}
			/>,
		);

		const accountButton = getByRole('button', { name: 'My account' });

		expect(accountButton).toHaveAttribute('aria-label', 'My account');
		expect(accountButton).toHaveAttribute('aria-expanded', 'false');
		expect(accountButton).toHaveAttribute(
			'data-link-name',
			'header : topbar : my account',
		);
		expect(accountButton).toHaveTextContent('My account');
		const icon = getByTestId('profile-icon');
		expect(accountButton).toContainElement(icon);

		fireEvent.click(icon);

		expect(accountButton).toHaveAttribute('aria-expanded', 'true');
		expect(getByRole('link', { name: 'Billing' })).toBeVisible();
		fireEvent.click(icon);
		expect(accountButton).toHaveAttribute('aria-expanded', 'false');
	});
});
