import '@testing-library/jest-dom';
import type { CountryCode } from '@guardian/libs';
import { act, fireEvent, render, screen } from '@testing-library/react';
import user from '@testing-library/user-event';
import { forwardRef, useImperativeHandle } from 'react';
import { submitComponentEvent } from '../client/ophan/ophan';
import { requestMultipleSignUps } from '../lib/newsletter-sign-up-requests';
import {
	clearSelection,
	toggleNewsletter,
} from '../lib/newslettersPageSelection';
import { useCountryCode } from '../lib/useCountryCode';
import { ConfigProvider } from './ConfigContext';
import { NewslettersPageSignUpTray } from './NewslettersPageSignUpTray.island';

jest.mock('../client/ophan/ophan', () => ({
	submitComponentEvent: jest.fn(),
}));

jest.mock('../lib/useAuthStatus', () => ({
	useAuthStatus: () => ({ kind: 'SignedOut' }),
}));

jest.mock('../lib/useCountryCode', () => ({
	useCountryCode: jest.fn(),
}));

jest.mock('../lib/newsletterSubscriptionCache', () => ({
	clearSubscriptionCache: jest.fn(),
}));

jest.mock('../lib/newsletter-sign-up-requests', () => ({
	...jest.requireActual<Record<string, unknown>>(
		'../lib/newsletter-sign-up-requests',
	),
	requestMultipleSignUps: jest.fn(),
}));

const mockExecuteAsync = jest.fn<Promise<string | null>, []>();
const mockGetRecaptchaValue = jest.fn<string | null, []>(() => null);
const mockResetRecaptcha = jest.fn();

jest.mock('react-google-recaptcha', () => ({
	__esModule: true,
	default: forwardRef(function MockRecaptcha(_props, ref) {
		useImperativeHandle(ref, () => ({
			executeAsync: mockExecuteAsync,
			getValue: mockGetRecaptchaValue,
			reset: mockResetRecaptcha,
		}));
		return null;
	}),
}));

const mockSubmitComponentEvent = submitComponentEvent as jest.MockedFunction<
	typeof submitComponentEvent
>;

const mockRequestMultipleSignUps =
	requestMultipleSignUps as jest.MockedFunction<
		typeof requestMultipleSignUps
	>;

const mockUseCountryCode = useCountryCode as jest.MockedFunction<
	typeof useCountryCode
>;

const EMAIL = 'reader@example.com';

const FIRST_EDITION = 'morning-briefing';
const SATURDAY_EDITION = 'saturday-edition';
const CLUESLETTER = 'cluesletter';
const BREAKING_NEWS_UK = 'breaking-news-uk';
const ART_WEEKLY = 'art-weekly';

const newsletter = (identityName: string, name = identityName) => ({
	identityName,
	name,
	illustrationSquare: `https://media.guim.co.uk/${identityName}.jpg`,
});

const select = (...identityNames: string[]) => {
	for (const identityName of identityNames) {
		act(() => toggleNewsletter(newsletter(identityName)));
	}
};

const renderTray = (props?: {
	useReCaptcha?: boolean;
	visibleRecaptcha?: boolean;
	captchaSiteKey?: string;
}) =>
	render(
		<ConfigProvider
			value={{
				renderingTarget: 'Web',
				darkModeAvailable: false,
				assetOrigin: '/',
				editionId: 'UK',
			}}
		>
			<main id="maincontent" />
			<NewslettersPageSignUpTray
				useReCaptcha={props?.useReCaptcha}
				visibleRecaptcha={props?.visibleRecaptcha}
				captchaSiteKey={
					props && 'captchaSiteKey' in props
						? props.captchaSiteKey
						: 'site-key'
				}
			/>
		</ConfigProvider>,
	);

const tray = () =>
	screen.queryByRole('region', { name: 'Selected newsletters' });

const confirmationTray = () =>
	screen.queryByRole('region', { name: 'Newsletter sign-up confirmation' });

/** Errors are part of the label, so match its start */
const emailInput = () => screen.getByLabelText(/^Enter your email/);

const openForm = async (testUser: ReturnType<typeof user.setup>) => {
	await testUser.click(
		screen.getByRole('button', { name: /^Continue with/ }),
	);
};

const setupForm = async ({
	newsletters = [FIRST_EDITION],
	email,
	props,
}: {
	newsletters?: string[];
	email?: string;
	props?: Parameters<typeof renderTray>[0];
} = {}) => {
	const testUser = user.setup();
	renderTray(props);
	select(...newsletters);
	await openForm(testUser);
	if (email !== undefined && email !== '') {
		await testUser.type(emailInput(), email);
	}
	return testUser;
};

const signUpButton = () => screen.getByRole('button', { name: /^Sign up to/ });

/** The arguments of the last sign-up request, by name */
const lastSignUpRequest = () => {
	const [
		email,
		newsletterIds,
		recaptchaToken,
		marketingOptIn,
		marketingOptInHidden,
	] = mockRequestMultipleSignUps.mock.lastCall ?? [];
	return {
		email,
		newsletterIds,
		recaptchaToken,
		marketingOptIn,
		marketingOptInHidden,
	};
};

/** The events sent to Ophan, with their values parsed */
const trackedEvents = () =>
	mockSubmitComponentEvent.mock.calls.map(([event]) => ({
		...event,
		value: JSON.parse(event.value ?? '{}') as Record<string, unknown>,
	}));

const trackedEvent = (description: string) =>
	trackedEvents().find(
		({ value }) =>
			value.eventDescription === description ||
			value.message === description,
	);

const okResponse = () => ({ ok: true }) as Response;
const failedResponse = () =>
	({ ok: false, text: () => Promise.resolve('Bad request') }) as Response;

describe('NewslettersPageSignUpTray', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		mockUseCountryCode.mockReturnValue(undefined);
		window.guardian.config.switches['usSignupHideMarketingToggle'] = false;
	});

	afterEach(() => {
		act(clearSelection);
	});

	describe('selection', () => {
		it('is hidden when no newsletters are selected', () => {
			renderTray();

			expect(tray()).not.toBeInTheDocument();
			expect(screen.getByRole('status')).toBeEmptyDOMElement();
		});

		it('appears with a summary when the first newsletter is selected', () => {
			renderTray();
			select(FIRST_EDITION);

			expect(tray()).toBeInTheDocument();
			expect(tray()).toHaveTextContent('1 newsletter selected');
			expect(
				screen.getByRole('button', {
					name: 'Continue with 1 newsletter',
				}),
			).toBeInTheDocument();
			expect(
				screen.getByRole('button', { name: 'Clear all' }),
			).toBeInTheDocument();
			expect(tray()?.querySelectorAll('img')).toHaveLength(1);
		});

		it('shows two thumbnails and a count of the rest as more are selected', () => {
			renderTray();
			select(
				FIRST_EDITION,
				SATURDAY_EDITION,
				CLUESLETTER,
				BREAKING_NEWS_UK,
				ART_WEEKLY,
			);

			expect(tray()).toHaveTextContent('5 newsletters selected');
			expect(
				screen.getByRole('button', {
					name: 'Continue with 5 newsletters',
				}),
			).toBeInTheDocument();
			expect(tray()?.querySelectorAll('img')).toHaveLength(2);
			expect(tray()).toHaveTextContent('+3');
		});

		it('updates the summary when newsletters are deselected, and hides when none remain', () => {
			renderTray();
			select(FIRST_EDITION, SATURDAY_EDITION);
			select(FIRST_EDITION);

			expect(tray()).toHaveTextContent('1 newsletter selected');

			select(SATURDAY_EDITION);

			expect(tray()).not.toBeInTheDocument();
		});

		it('announces changes to the selection', () => {
			renderTray();
			select(FIRST_EDITION, SATURDAY_EDITION);

			expect(screen.getByRole('status')).toHaveTextContent(
				'2 newsletters selected',
			);

			select(FIRST_EDITION, SATURDAY_EDITION);

			expect(screen.getByRole('status')).toHaveTextContent(
				'No newsletters selected',
			);
		});

		it('clears the selection, hides and tracks the number cleared on "Clear all"', () => {
			renderTray();
			select(FIRST_EDITION, SATURDAY_EDITION, CLUESLETTER);

			fireEvent.click(screen.getByRole('button', { name: 'Clear all' }));

			expect(tray()).not.toBeInTheDocument();
			expect(document.getElementById('maincontent')).toHaveFocus();
			expect(mockSubmitComponentEvent).toHaveBeenCalledTimes(1);

			const [event, renderingTarget] =
				mockSubmitComponentEvent.mock.calls[0]!;
			expect(renderingTarget).toBe('Web');
			expect(event).toMatchObject({
				component: {
					componentType: 'NEWSLETTER_SUBSCRIPTION',
					id: 'DCR NewslettersPageSignUpTray',
				},
				action: 'CLICK',
				abTest: {
					name: 'newsletters-page-redesign',
					variant: 'variant',
				},
			});
			expect(JSON.parse(event.value ?? '{}')).toMatchObject({
				eventDescription: 'clear-all',
				newslettersCleared: 3,
			});
		});
	});

	describe('sign-up form', () => {
		it('expands from "Continue" and moves focus to the email input', async () => {
			const testUser = user.setup();
			renderTray();
			select(FIRST_EDITION, SATURDAY_EDITION);

			await openForm(testUser);

			expect(emailInput()).toHaveFocus();
			expect(tray()).toHaveTextContent('2 newsletters selected');
			expect(signUpButton()).toHaveAccessibleName(
				'Sign up to 2 newsletters',
			);
			expect(
				screen.getByRole('button', { name: 'Collapse sign-up form' }),
			).toBeInTheDocument();
			expect(
				screen.queryByRole('button', { name: 'Clear all' }),
			).not.toBeInTheDocument();
			expect(
				screen.getByRole('switch', {
					name: /Get updates about our journalism/,
				}),
			).toBeChecked();
			expect(tray()).toHaveTextContent('Privacy Notice:');
		});

		it('keeps the selection and email when collapsed, and returns focus to "Continue"', async () => {
			const testUser = await setupForm({
				newsletters: [FIRST_EDITION, SATURDAY_EDITION],
				email: EMAIL,
			});

			await testUser.click(
				screen.getByRole('button', { name: 'Collapse sign-up form' }),
			);

			const continueButton = screen.getByRole('button', {
				name: 'Continue with 2 newsletters',
			});
			expect(continueButton).toHaveFocus();
			expect(trackedEvent('collapse-form')).toMatchObject({
				action: 'CLOSE',
				value: { newslettersSelected: 2 },
			});

			await testUser.click(continueButton);

			expect(emailInput()).toHaveValue(EMAIL);
		});

		it('updates the summary as cards are toggled while open, and hides when none remain', async () => {
			await setupForm({ email: EMAIL });

			select(SATURDAY_EDITION, CLUESLETTER);

			expect(tray()).toHaveTextContent('3 newsletters selected');
			expect(signUpButton()).toHaveAccessibleName(
				'Sign up to 3 newsletters',
			);
			expect(emailInput()).toHaveValue(EMAIL);

			select(FIRST_EDITION, SATURDAY_EDITION, CLUESLETTER);

			expect(tray()).not.toBeInTheDocument();

			select(SATURDAY_EDITION);

			expect(
				screen.getByRole('button', {
					name: 'Continue with 1 newsletter',
				}),
			).toBeInTheDocument();
		});

		it.each([
			['', 'Please enter your email address'],
			['not-an-email', 'Please enter a valid email address'],
		])(
			'shows an error and sends no request for the email "%s"',
			async (email, error) => {
				const testUser = await setupForm({ email });

				await testUser.click(signUpButton());

				expect(screen.getByRole('alert')).toHaveTextContent(error);
				expect(emailInput()).toHaveAttribute('aria-invalid', 'true');
				expect(emailInput()).toHaveAccessibleDescription(error);
				expect(emailInput()).toHaveFocus();
				expect(mockRequestMultipleSignUps).not.toHaveBeenCalled();
			},
		);

		it('disables the form and locks the selection until there is a response', async () => {
			let respond: (response: Response) => void = () => undefined;
			mockRequestMultipleSignUps.mockReturnValue(
				new Promise((resolve) => {
					respond = resolve;
				}),
			);
			const testUser = await setupForm({
				newsletters: [FIRST_EDITION, SATURDAY_EDITION],
				email: EMAIL,
			});

			await testUser.click(signUpButton());

			expect(
				screen.getByRole('button', { name: 'Signing you up…' }),
			).toBeDisabled();
			expect(
				screen.getByRole('button', { name: 'Collapse sign-up form' }),
			).toBeDisabled();
			const toggle = screen.getByRole('switch', {
				name: /Get updates about our journalism/,
			});
			await testUser.click(toggle);
			expect(toggle).toHaveAttribute('aria-checked', 'true');

			select(CLUESLETTER);

			expect(tray()).toHaveTextContent('2 newsletters selected');

			await act(async () => {
				respond(failedResponse());
				// Lets the response be read
				await Promise.resolve();
			});
			select(CLUESLETTER);

			expect(tray()).toHaveTextContent('3 newsletters selected');
		});

		it('signs up, then shows and focuses the confirmation and clears the selection', async () => {
			mockRequestMultipleSignUps.mockResolvedValue(okResponse());
			const testUser = await setupForm({
				newsletters: [FIRST_EDITION, SATURDAY_EDITION],
				email: `  ${EMAIL} `,
			});

			await testUser.click(signUpButton());

			expect(lastSignUpRequest()).toEqual({
				email: EMAIL,
				newsletterIds: [FIRST_EDITION, SATURDAY_EDITION],
				recaptchaToken: '',
				marketingOptIn: true,
				marketingOptInHidden: undefined,
			});
			const confirmation = await screen.findByText('You’re signed up!');
			expect(confirmation.closest('p')).toHaveFocus();
			expect(confirmationTray()).toHaveTextContent(
				'Your newsletters will arrive in your email inbox.',
			);
			expect(confirmationTray()).not.toHaveTextContent(EMAIL);
			expect(confirmationTray()).not.toHaveTextContent(
				'newsletters selected',
			);

			expect(trackedEvent('form-submit')).toMatchObject({
				action: 'CLICK',
				value: {
					newsletterIds: [FIRST_EDITION, SATURDAY_EDITION],
					newsletterCount: 2,
				},
			});
			expect(trackedEvent('success-response')).toMatchObject({
				action: 'SUBSCRIBE',
				value: {
					newsletterIds: [FIRST_EDITION, SATURDAY_EDITION],
					newsletterCount: 2,
					marketingOptInType: 'similar-guardian-products-optin',
				},
			});
		});

		it('sends the marketing opt-out when the toggle is switched off', async () => {
			mockRequestMultipleSignUps.mockResolvedValue(okResponse());
			const testUser = await setupForm();
			await testUser.click(
				screen.getByRole('switch', {
					name: /Get updates about our journalism/,
				}),
			);
			await testUser.type(emailInput(), EMAIL);

			await testUser.click(signUpButton());

			expect(lastSignUpRequest()).toMatchObject({
				marketingOptIn: false,
			});
		});

		it('closes the confirmation from its close button', async () => {
			mockRequestMultipleSignUps.mockResolvedValue(okResponse());
			const testUser = await setupForm({ email: EMAIL });
			await testUser.click(signUpButton());

			await testUser.click(
				await screen.findByRole('button', {
					name: 'Close sign-up confirmation',
				}),
			);

			expect(confirmationTray()).not.toBeInTheDocument();
			expect(tray()).not.toBeInTheDocument();
			expect(document.getElementById('maincontent')).toHaveFocus();
			expect(trackedEvent('close-confirmation')).toMatchObject({
				action: 'CLOSE',
			});
		});

		it('shows the selection summary when a card is selected after signing up', async () => {
			mockRequestMultipleSignUps.mockResolvedValue(okResponse());
			const testUser = await setupForm({ email: EMAIL });
			await testUser.click(signUpButton());
			await screen.findByText('You’re signed up!');

			select(SATURDAY_EDITION);

			expect(
				screen.queryByText('You’re signed up!'),
			).not.toBeInTheDocument();
			expect(
				screen.getByRole('button', {
					name: 'Continue with 1 newsletter',
				}),
			).toBeInTheDocument();
		});

		it.each([
			{
				failure: 'sign-up returns a non-OK response',
				request: () => Promise.resolve(failedResponse()),
				responseText: 'Bad request',
			},
			{
				failure: 'the response body cannot be read',
				request: () =>
					Promise.resolve({
						...failedResponse(),
						text: () =>
							Promise.reject(new Error('Body read failed')),
					}),
				responseText: '[response body could not be read]',
			},
			{
				failure: 'the network request rejects',
				request: () =>
					Promise.reject<Response>(new Error('Network failed')),
				responseText: '[fetch failure - no response]',
			},
		])(
			'shows an error, keeps state, and can retry when $failure',
			async ({ request, responseText }) => {
				mockExecuteAsync
					.mockResolvedValueOnce('first-token')
					.mockResolvedValueOnce('second-token');
				mockRequestMultipleSignUps
					.mockImplementationOnce(request)
					.mockResolvedValueOnce(okResponse());
				const testUser = await setupForm({
					email: EMAIL,
					props: { useReCaptcha: true },
				});

				await testUser.click(signUpButton());

				expect(await screen.findByRole('alert')).toHaveTextContent(
					'Sign up failed. Please try again.',
				);
				expect(emailInput()).toHaveValue(EMAIL);
				expect(emailInput()).toHaveAccessibleDescription(
					'Sign up failed. Please try again.',
				);
				expect(tray()).toHaveTextContent('1 newsletter selected');
				expect(signUpButton()).toBeEnabled();
				expect(mockResetRecaptcha).toHaveBeenCalledTimes(1);
				expect(trackedEvent('failure-response')).toMatchObject({
					action: 'RETURN',
					value: {
						newsletterIds: [FIRST_EDITION],
						newsletterCount: 1,
						responseText,
					},
				});

				select(SATURDAY_EDITION);
				expect(tray()).toHaveTextContent('2 newsletters selected');

				await testUser.click(signUpButton());

				expect(
					await screen.findByText('You’re signed up!'),
				).toBeInTheDocument();
				expect(lastSignUpRequest()).toMatchObject({
					email: EMAIL,
					newsletterIds: [FIRST_EDITION, SATURDAY_EDITION],
					recaptchaToken: 'second-token',
				});
			},
		);

		it('shows an error when reCAPTCHA fails', async () => {
			mockExecuteAsync.mockResolvedValue(null);
			const testUser = await setupForm({
				email: EMAIL,
				props: { useReCaptcha: true },
			});

			await testUser.click(signUpButton());

			expect(await screen.findByRole('alert')).toHaveTextContent(
				'Sign up failed. Please try again.',
			);
			expect(mockRequestMultipleSignUps).not.toHaveBeenCalled();
			expect(mockResetRecaptcha).toHaveBeenCalledTimes(1);
		});

		it('uses getValue when visible reCAPTCHA is enabled', async () => {
			mockGetRecaptchaValue.mockReturnValueOnce('visible-token');
			mockRequestMultipleSignUps.mockResolvedValueOnce(okResponse());
			const testUser = await setupForm({
				email: EMAIL,
				props: { useReCaptcha: true, visibleRecaptcha: true },
			});

			await testUser.click(signUpButton());

			expect(
				await screen.findByText('You’re signed up!'),
			).toBeInTheDocument();
			expect(mockExecuteAsync).not.toHaveBeenCalled();
			expect(lastSignUpRequest()).toMatchObject({
				recaptchaToken: 'visible-token',
			});
		});

		it('fails and tracks when reCAPTCHA is enabled without a site key', async () => {
			const testUser = await setupForm({
				email: EMAIL,
				props: { useReCaptcha: true, captchaSiteKey: undefined },
			});

			await testUser.click(signUpButton());

			expect(await screen.findByRole('alert')).toHaveTextContent(
				'Sign up failed. Please try again.',
			);
			expect(mockRequestMultipleSignUps).not.toHaveBeenCalled();
			expect(
				trackedEvent('captcha-not-loaded-when-needed'),
			).toMatchObject({
				action: 'CLOSE',
			});
		});
	});

	describe('US hide marketing toggle (usSignupHideMarketingToggle switch)', () => {
		const marketingToggle = () =>
			screen.queryByRole('switch', {
				name: /Get updates about our journalism/,
			});

		const openFormWith = async ({
			switchOn,
			country,
		}: {
			switchOn: boolean;
			/** `undefined` while the reader's country is still loading */
			country: CountryCode | undefined;
		}) => {
			window.guardian.config.switches['usSignupHideMarketingToggle'] =
				switchOn;
			mockUseCountryCode.mockReturnValue(country);
			const testUser = user.setup();
			renderTray();
			select(FIRST_EDITION);
			await openForm(testUser);
			return testUser;
		};

		it('hides the toggle in the US when the switch is on, and sends and tracks it as hidden', async () => {
			mockRequestMultipleSignUps.mockResolvedValue(okResponse());
			const testUser = await openFormWith({
				switchOn: true,
				country: 'US',
			});

			expect(marketingToggle()).not.toBeInTheDocument();

			await testUser.type(emailInput(), EMAIL);
			await testUser.click(signUpButton());

			expect(lastSignUpRequest()).toMatchObject({
				marketingOptIn: true,
				marketingOptInHidden: true,
			});
			await screen.findByText('You’re signed up!');
			expect(trackedEvent('success-response')).toMatchObject({
				value: {
					marketingOptInType:
						'similar-guardian-products-optin-hidden-us',
				},
			});
		});

		it.each<{
			caseName: string;
			switchOn: boolean;
			country: CountryCode | undefined;
		}>([
			{ caseName: 'outside the US', switchOn: true, country: 'GB' },
			{
				caseName: 'while the country is still loading',
				switchOn: true,
				country: undefined,
			},
			{
				caseName: 'in the US when the switch is off',
				switchOn: false,
				country: 'US',
			},
		])('shows the toggle $caseName', async ({ switchOn, country }) => {
			await openFormWith({ switchOn, country });

			expect(marketingToggle()).toBeInTheDocument();
		});
	});
});
