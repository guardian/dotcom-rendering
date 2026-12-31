import type { AbTest } from '@guardian/ophan-tracker-js';
import { render, screen, waitFor } from '@testing-library/react';
import user from '@testing-library/user-event';
import { forwardRef, useImperativeHandle } from 'react';
import {
	reportTrackingEvent,
	requestMultipleSignUps,
} from '../lib/newsletter-sign-up-requests';
import { useAuthStatus, useIsSignedIn } from '../lib/useAuthStatus';
import { useCountryCode } from '../lib/useCountryCode';
import { ConfigProvider } from './ConfigContext';
import { ManyNewsletterSignUp } from './ManyNewsletterSignUp.island';
import { BUTTON_ROLE } from './NewsletterCard';

const NEWSLETTER_IDENTITY_NAME = 'morning-briefing';
const NEWSLETTER_LIST_ID = 1234;
const TEST_EMAIL = 'reader@example.com';
const SIGN_UP_BUTTON_NAME = 'Sign up for the newsletter you selected';

jest.mock('../lib/useAuthStatus', () => ({
	useAuthStatus: jest.fn().mockReturnValue({ kind: 'SignedOut' }),
	useIsSignedIn: jest.fn(),
}));

jest.mock('../lib/useCountryCode', () => ({
	useCountryCode: jest.fn(),
}));

jest.mock('../lib/newsletterSubscriptionCache', () => ({
	clearSubscriptionCache: jest.fn(),
}));

jest.mock('../lib/newsletter-sign-up-requests', () => ({
	reportTrackingEvent: jest.fn().mockResolvedValue(undefined),
	requestMultipleSignUps: jest.fn(),
}));

const mockExecuteAsync = jest.fn<Promise<string | null>, []>();

jest.mock('react-google-recaptcha', () => ({
	__esModule: true,
	default: forwardRef(function MockRecaptcha(_props, ref) {
		useImperativeHandle(ref, () => ({
			executeAsync: mockExecuteAsync,
			getValue: () => null,
			reset: () => undefined,
		}));
		return null;
	}),
}));

type RenderOptions = {
	abTest?: AbTest;
	useReCaptcha?: boolean;
	captchaSiteKey?: string;
};

const renderSignupForm = ({
	abTest,
	useReCaptcha = false,
	captchaSiteKey,
}: RenderOptions = {}) =>
	render(
		<ConfigProvider
			value={{
				renderingTarget: 'Web',
				darkModeAvailable: false,
				assetOrigin: '/',
				editionId: 'UK',
			}}
		>
			<ManyNewsletterSignUp
				useReCaptcha={useReCaptcha}
				captchaSiteKey={captchaSiteKey}
				abTest={abTest}
			/>
		</ConfigProvider>,
	);

/**
 * Adds a fake newsletter toggle button to the document body so that
 * ManyNewsletterSignUp can discover it via its DOM event listeners.
 * Must be added before renderSignupForm() so the useEffect attaches listeners.
 */
const addNewsletterButton = (
	identityName: string,
	listId: number,
): HTMLButtonElement => {
	const button = document.createElement('button');
	button.setAttribute('data-role', BUTTON_ROLE);
	button.setAttribute('data-identity-name', identityName);
	button.setAttribute('data-list-id', String(listId));
	document.body.appendChild(button);
	return button;
};

const openSignupForm = async (
	testUser: ReturnType<typeof user.setup>,
	options?: RenderOptions,
): Promise<void> => {
	const newsletterButton = addNewsletterButton(
		NEWSLETTER_IDENTITY_NAME,
		NEWSLETTER_LIST_ID,
	);
	renderSignupForm(options);
	await testUser.click(newsletterButton);

	await waitFor(() => {
		expect(screen.getByLabelText('Enter your email')).toBeInTheDocument();
	});
};

const submitForm = async (
	testUser: ReturnType<typeof user.setup>,
	email = TEST_EMAIL,
): Promise<void> => {
	await testUser.type(screen.getByLabelText('Enter your email'), email);
	await testUser.click(
		screen.getByRole('button', { name: SIGN_UP_BUTTON_NAME }),
	);
};

describe('ManyNewsletterSignUp', () => {
	const pageConfig = window.guardian.config
		.page as typeof window.guardian.config.page & {
		ajaxUrl?: string;
	};

	beforeEach(() => {
		jest.clearAllMocks();

		(useIsSignedIn as jest.Mock).mockReturnValue(false);
		(useAuthStatus as jest.Mock).mockReturnValue({ kind: 'SignedOut' });
		(useCountryCode as jest.Mock).mockReturnValue(undefined);

		pageConfig.ajaxUrl = 'https://api.nextgen.guardianapps.co.uk';
		window.guardian.config.switches['usSignupHideMarketingToggle'] = false;

		(requestMultipleSignUps as jest.Mock).mockResolvedValue({ ok: true });
	});

	afterEach(() => {
		for (const el of document.querySelectorAll(
			`[data-role=${BUTTON_ROLE}]`,
		)) {
			el.remove();
		}
	});

	describe('A/B test tracking', () => {
		it.each([
			{ assignment: 'no assignment', abTest: undefined },
			{
				assignment: 'control',
				abTest: {
					name: 'newsletters-page-redesign',
					variant: 'control',
				},
			},
		])('sends sign-up events with $assignment', async ({ abTest }) => {
			const testUser = user.setup();
			await openSignupForm(testUser, { abTest });
			await submitForm(testUser);

			await waitFor(() => {
				expect(reportTrackingEvent).toHaveBeenCalledWith(
					'ManyNewsletterSignUp',
					'success-response',
					'Web',
					expect.objectContaining({
						listIds: [NEWSLETTER_LIST_ID],
					}),
					abTest,
				);
			});
			expect(reportTrackingEvent).toHaveBeenCalledWith(
				'ManyNewsletterSignUp',
				'form-submit',
				'Web',
				{ listIds: [NEWSLETTER_LIST_ID] },
				abTest,
			);
		});

		describe('failure cases', () => {
			const abTest: AbTest = {
				name: 'newsletters-page-redesign',
				variant: 'control',
			};

			it('sends a failure-response event when the sign-up request is rejected by the server', async () => {
				(requestMultipleSignUps as jest.Mock).mockResolvedValue({
					ok: false,
					text: () => Promise.resolve('Bad request'),
				});
				const testUser = user.setup();
				await openSignupForm(testUser, { abTest });
				await submitForm(testUser);

				await waitFor(() => {
					expect(reportTrackingEvent).toHaveBeenCalledWith(
						'ManyNewsletterSignUp',
						'failure-response',
						'Web',
						expect.objectContaining({
							listIds: [NEWSLETTER_LIST_ID],
							responseText: 'Bad request',
						}),
						abTest,
					);
				});
				expect(reportTrackingEvent).not.toHaveBeenCalledWith(
					'ManyNewsletterSignUp',
					'success-response',
					expect.anything(),
					expect.anything(),
					expect.anything(),
				);
			});

			it('sends a failure-response event when the sign-up request fails to send', async () => {
				(requestMultipleSignUps as jest.Mock).mockRejectedValue(
					new Error('network error'),
				);
				const testUser = user.setup();
				await openSignupForm(testUser, { abTest });
				await submitForm(testUser);

				await waitFor(() => {
					expect(reportTrackingEvent).toHaveBeenCalledWith(
						'ManyNewsletterSignUp',
						'failure-response',
						'Web',
						expect.objectContaining({
							responseText: '[fetch failure - no response]',
						}),
						abTest,
					);
				});
			});

			it('sends a captcha-failure event and does not sign up when reCAPTCHA returns no token', async () => {
				mockExecuteAsync.mockResolvedValue(null);
				const testUser = user.setup();
				await openSignupForm(testUser, {
					abTest,
					useReCaptcha: true,
					captchaSiteKey: 'test-site-key',
				});
				await submitForm(testUser);

				await waitFor(() => {
					expect(reportTrackingEvent).toHaveBeenCalledWith(
						'ManyNewsletterSignUp',
						'captcha-failure',
						'Web',
						undefined,
						abTest,
					);
				});
				expect(reportTrackingEvent).toHaveBeenCalledWith(
					'ManyNewsletterSignUp',
					'captcha-execute',
					'Web',
					undefined,
					abTest,
				);
				expect(requestMultipleSignUps).not.toHaveBeenCalled();
			});

			it('sends a captcha-not-loaded-when-needed event when reCAPTCHA is required but not loaded', async () => {
				const testUser = user.setup();
				// Without a site key the reCAPTCHA component is never rendered
				await openSignupForm(testUser, { abTest, useReCaptcha: true });
				await submitForm(testUser);

				await waitFor(() => {
					expect(reportTrackingEvent).toHaveBeenCalledWith(
						'ManyNewsletterSignUp',
						'captcha-not-loaded-when-needed',
						'Web',
						undefined,
						abTest,
					);
				});
				expect(requestMultipleSignUps).not.toHaveBeenCalled();
			});
		});
	});

	describe('US hide marketing toggle (usSignupHideMarketingToggle switch)', () => {
		beforeEach(() => {
			window.guardian.config.switches['usSignupHideMarketingToggle'] =
				true;
		});

		it('switch on + US + signed out: hides marketing checkbox, sends marketingOptInHidden=true', async () => {
			const testUser = user.setup();
			(useCountryCode as jest.Mock).mockReturnValue('US');
			await openSignupForm(testUser);

			expect(
				screen.queryByLabelText(/Get updates about our journalism/),
			).not.toBeInTheDocument();

			await submitForm(testUser);

			await waitFor(() => {
				expect(requestMultipleSignUps).toHaveBeenCalledWith(
					TEST_EMAIL,
					[NEWSLETTER_IDENTITY_NAME],
					'',
					true,
					true,
				);
			});
		});

		it('switch on + US + signed out: tracking uses similar-guardian-products-optin-hidden-us', async () => {
			const testUser = user.setup();
			(useCountryCode as jest.Mock).mockReturnValue('US');
			await openSignupForm(testUser);
			await submitForm(testUser);

			await waitFor(() => {
				expect(reportTrackingEvent).toHaveBeenCalledWith(
					'ManyNewsletterSignUp',
					'success-response',
					expect.anything(),
					expect.objectContaining({
						marketingOptInType:
							'similar-guardian-products-optin-hidden-us',
					}),
					undefined,
				);
			});
		});

		it('switch on + non-US + signed out: shows checkbox, no marketingOptInHidden', async () => {
			const testUser = user.setup();
			(useCountryCode as jest.Mock).mockReturnValue('GB');
			await openSignupForm(testUser);

			expect(
				await screen.findByLabelText(
					/Get updates about our journalism/,
				),
			).toBeInTheDocument();

			await submitForm(testUser);

			await waitFor(() => {
				expect(requestMultipleSignUps).toHaveBeenCalledWith(
					TEST_EMAIL,
					[NEWSLETTER_IDENTITY_NAME],
					'',
					true,
					undefined,
				);
			});
		});

		it('switch on + pending country (undefined) + signed out: shows checkbox', async () => {
			const testUser = user.setup();
			(useCountryCode as jest.Mock).mockReturnValue(undefined);
			await openSignupForm(testUser);

			expect(
				await screen.findByLabelText(
					/Get updates about our journalism/,
				),
			).toBeInTheDocument();
		});

		it('switch on + US + signed in: checkbox not shown (signed-in), no marketingOptInHidden', async () => {
			const testUser = user.setup();
			(useCountryCode as jest.Mock).mockReturnValue('US');
			(useIsSignedIn as jest.Mock).mockReturnValue(true);
			(useAuthStatus as jest.Mock).mockReturnValue({ kind: 'SignedIn' });
			await openSignupForm(testUser);

			expect(
				screen.queryByLabelText(/Get updates about our journalism/),
			).not.toBeInTheDocument();

			await submitForm(testUser);

			await waitFor(() => {
				expect(requestMultipleSignUps).toHaveBeenCalledWith(
					TEST_EMAIL,
					[NEWSLETTER_IDENTITY_NAME],
					'',
					undefined,
					undefined,
				);
			});
		});

		it('switch off + US + signed out: shows checkbox', async () => {
			window.guardian.config.switches['usSignupHideMarketingToggle'] =
				false;
			const testUser = user.setup();
			(useCountryCode as jest.Mock).mockReturnValue('US');
			await openSignupForm(testUser);

			expect(
				await screen.findByLabelText(
					/Get updates about our journalism/,
				),
			).toBeInTheDocument();
		});
	});
});
