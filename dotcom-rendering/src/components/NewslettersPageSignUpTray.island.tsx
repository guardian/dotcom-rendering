import { css } from '@emotion/react';
import { space, visuallyHidden } from '@guardian/source/foundations';
import type { ChangeEventHandler, FormEvent, ReactEventHandler } from 'react';
import { useEffect, useRef, useState } from 'react';
// Note - the package also exports a component as a named export "ReCAPTCHA",
// that version will compile and render but is non-functional.
// Use the default export instead.
import ReactGoogleRecaptcha from 'react-google-recaptcha';
import { getZIndex } from '../lib/getZIndex';
import {
	getEffectiveMarketingOptIn,
	getMarketingOptInType,
} from '../lib/newsletter-marketing-opt-in';
import {
	requestMultipleSignUps,
	type TrackingEventDescription,
	type TrackingEventExtraDetails,
} from '../lib/newsletter-sign-up-requests';
import {
	clearSelection,
	setSelectionLocked,
	useSelectedNewsletters,
} from '../lib/newslettersPageSelection';
import {
	trackSignUpTrayEvent,
	trackTrayInteraction,
} from '../lib/newslettersPageSelectionTracking';
import { clearSubscriptionCache } from '../lib/newsletterSubscriptionCache';
import { useAuthStatus } from '../lib/useAuthStatus';
import { useHideMarketingToggleForCountry } from '../lib/useHideMarketingToggleForCountry';
import { useConfig } from './ConfigContext';
import {
	CONFIRMATION_FOCUS_TARGET,
	NewslettersPageSignUpTrayConfirmation,
} from './NewslettersPageSignUpTrayConfirmation';
import type { NewslettersPageSignUpTrayFormStatus } from './NewslettersPageSignUpTrayForm';
import {
	EMAIL_FOCUS_TARGET,
	NewslettersPageSignUpTrayForm,
} from './NewslettersPageSignUpTrayForm';
import {
	CONTINUE_FOCUS_TARGET,
	NewslettersPageSignUpTraySelection,
} from './NewslettersPageSignUpTraySelection';
import { pluraliseNewsletters } from './NewslettersPageSignUpTrayShared';

type Props = {
	/** Whether sign-ups should be protected by reCAPTCHA at all */
	useReCaptcha?: boolean;
	/** Whether to show the visible (checkbox) reCAPTCHA */
	visibleRecaptcha?: boolean;
	captchaSiteKey?: string;
};

type View = 'selection' | 'form' | 'confirmation';

type FocusTarget =
	| typeof CONTINUE_FOCUS_TARGET
	| typeof EMAIL_FOCUS_TARGET
	| typeof CONFIRMATION_FOCUS_TARGET;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const stickyStyles = css`
	position: sticky;
	bottom: 0;
	z-index: ${getZIndex('newslettersPageSignUpTray')};
`;

const visibleRecaptchaStyles = css`
	padding: ${space[2]}px 0;
`;

const invisibleRecaptchaStyles = css`
	.grecaptcha-badge {
		visibility: hidden;
	}
`;

/** Moves focus once the tray hides, without scrolling */
const focusMainContent = () => {
	const main = document.getElementById('maincontent');
	if (!main) return;
	if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
	main.focus({ preventScroll: true });
};

/**
 * Sign-up tray for the redesigned All Newsletters page, shown while any
 * newsletters are selected. "Continue" expands it into a sign-up form,
 * which is replaced by a confirmation once the reader has signed up.
 *
 * The live region is always rendered so announcements aren't lost as the
 * tray appears or disappears.
 */
export const NewslettersPageSignUpTray = ({
	useReCaptcha = false,
	visibleRecaptcha = false,
	captchaSiteKey,
}: Props) => {
	const selectedNewsletters = useSelectedNewsletters();
	const { renderingTarget } = useConfig();
	const authStatus = useAuthStatus();
	const hideMarketingToggle = useHideMarketingToggleForCountry();

	const [hasSelected, setHasSelected] = useState(false);
	const [view, setView] = useState<View>('selection');
	const [email, setEmail] = useState('');
	const [status, setStatus] =
		useState<NewslettersPageSignUpTrayFormStatus>('NotSent');
	const [marketingOptIn, setMarketingOptIn] = useState(true);

	const sectionRef = useRef<HTMLElement>(null);
	const reCaptchaRef = useRef<ReactGoogleRecaptcha>(null);
	const pendingFocus = useRef<FocusTarget | null>(null);

	const count = selectedNewsletters.length;

	const isSignedIn =
		authStatus.kind === 'Pending'
			? 'Pending'
			: authStatus.kind === 'SignedIn';
	/** The toggle is hidden in some countries, where readers are opted in */
	const marketingOptInHiddenForCountry =
		hideMarketingToggle && isSignedIn === false;

	// These are set during render rather than in effects, to avoid extra renders
	if (count > 0 && !hasSelected) setHasSelected(true);
	// Selecting a newsletter after signing up starts a new selection
	if (view === 'confirmation' && count > 0) setView('selection');
	// Deselecting every newsletter hides the form. While a request is in
	// flight the form stays, so the confirmation can replace it.
	if (view === 'form' && count === 0 && status !== 'Loading') {
		setView('selection');
		setStatus('NotSent');
	}

	const isTrayVisible = count > 0 || view === 'confirmation';

	const announcement =
		view === 'confirmation'
			? '' // Focus moves to the confirmation, which is read out instead
			: count > 0
				? `${pluraliseNewsletters(count)} selected`
				: hasSelected
					? 'No newsletters selected'
					: '';

	const focusInTray = (target: FocusTarget) => {
		const element = sectionRef.current?.querySelector<HTMLElement>(
			`[data-tray-focus="${target}"]`,
		);
		element?.focus({ preventScroll: true });
	};

	// The request is for the current selection, so it can't change until
	// there's a response
	useEffect(() => {
		setSelectionLocked(status === 'Loading');
	}, [status]);
	useEffect(() => () => setSelectionLocked(false), []);

	// Moves focus once a change of view has rendered
	useEffect(() => {
		const target = pendingFocus.current;
		if (!target) return;
		pendingFocus.current = null;
		focusInTray(target);
	}, [view]);

	const trackEvent = (
		eventDescription: TrackingEventDescription,
		details?: TrackingEventExtraDetails,
	) => trackSignUpTrayEvent({ eventDescription, details, renderingTarget });

	const handleClearAll = () => {
		trackTrayInteraction({
			eventDescription: 'clear-all',
			newslettersCleared: count,
			renderingTarget,
		});
		clearSelection();
		focusMainContent();
	};

	const handleContinue = () => {
		pendingFocus.current = EMAIL_FOCUS_TARGET;
		setView('form');
	};

	const handleCollapse = () => {
		trackTrayInteraction({
			eventDescription: 'collapse-form',
			newslettersSelected: count,
			renderingTarget,
		});
		pendingFocus.current = CONTINUE_FOCUS_TARGET;
		setView('selection');
		setStatus('NotSent');
	};

	const handleCloseConfirmation = () => {
		trackTrayInteraction({
			eventDescription: 'close-confirmation',
			renderingTarget,
		});
		setView('selection');
		focusMainContent();
	};

	/** A reCAPTCHA token can only be used once, so retries need a new one */
	const resetReCaptcha = () => reCaptchaRef.current?.reset();

	const handleEmailChange: ChangeEventHandler<HTMLInputElement> = (event) => {
		setEmail(event.target.value);
		if (status !== 'Loading') setStatus('NotSent');
	};

	const sendRequest = async (
		emailAddress: string,
		newsletterIds: string[],
		reCaptchaToken: string,
	): Promise<void> => {
		const effectiveMarketingOptIn = getEffectiveMarketingOptIn({
			marketingOptInHiddenForCountry,
			isSignedIn,
			marketingOptIn,
		});
		const marketingOptInType = getMarketingOptInType({
			marketingOptInHiddenForCountry,
			isSignedIn,
			effectiveMarketingOptIn,
		});
		const details = {
			newsletterIds,
			newsletterCount: newsletterIds.length,
			...(marketingOptInType !== undefined && { marketingOptInType }),
		};

		const response = await requestMultipleSignUps(
			emailAddress,
			newsletterIds,
			reCaptchaToken,
			effectiveMarketingOptIn,
			marketingOptInHiddenForCountry ? true : undefined,
		).catch(() => undefined);

		if (response?.ok !== true) {
			const responseText = response
				? await response
						.text()
						.catch(() => '[response body could not be read]')
				: '[fetch failure - no response]';
			trackEvent('failure-response', {
				...details,
				responseText: responseText.substring(0, 100),
			});
			resetReCaptcha();
			setStatus('Failed');
			return;
		}

		trackEvent('success-response', details);

		if (authStatus.kind === 'SignedIn') {
			clearSubscriptionCache();
		}

		// Cleared first, so the form doesn't render without a selection
		// before the confirmation replaces it. Clearing works while locked.
		clearSelection();
		pendingFocus.current = CONFIRMATION_FOCUS_TARGET;
		setView('confirmation');
		setStatus('NotSent');
	};

	const handleSubmit = async (
		event: FormEvent<HTMLFormElement>,
	): Promise<void> => {
		event.preventDefault();
		if (status === 'Loading') return;

		const emailAddress = email.trim();
		if (emailAddress === '' || !emailRegex.test(emailAddress)) {
			setStatus(emailAddress === '' ? 'EmptyEmail' : 'InvalidEmail');
			focusInTray(EMAIL_FOCUS_TARGET);
			return;
		}

		const newsletterIds = selectedNewsletters.map(
			({ identityName }) => identityName,
		);
		trackEvent('form-submit', {
			newsletterIds,
			newsletterCount: newsletterIds.length,
		});

		if (!useReCaptcha) {
			setStatus('Loading');
			return sendRequest(emailAddress, newsletterIds, '');
		}

		if (!reCaptchaRef.current) {
			trackEvent('captcha-not-loaded-when-needed');
			setStatus('Failed');
			return;
		}

		setStatus('Loading');
		trackEvent('captcha-execute');
		const token = visibleRecaptcha
			? reCaptchaRef.current.getValue()
			: await reCaptchaRef.current.executeAsync().catch(() => null);

		if (token === null || token === '') {
			trackEvent('captcha-failure');
			resetReCaptcha();
			setStatus('Failed');
			return;
		}

		trackEvent('captcha-success');
		return sendRequest(emailAddress, newsletterIds, token);
	};

	const handleCaptchaError: ReactEventHandler<HTMLDivElement> = (event) => {
		trackEvent('captcha-error', { eventType: event.type, status });
		resetReCaptcha();
	};

	const showMarketingToggle =
		isSignedIn === false && !marketingOptInHiddenForCountry;

	return (
		<>
			<div css={css(visuallyHidden)} role="status" aria-live="polite">
				{announcement}
			</div>
			{isTrayVisible && (
				<section
					ref={sectionRef}
					css={stickyStyles}
					aria-label={
						view === 'confirmation'
							? 'Newsletter sign-up confirmation'
							: 'Selected newsletters'
					}
				>
					{view === 'selection' && (
						<NewslettersPageSignUpTraySelection
							selectedNewsletters={selectedNewsletters}
							onClearAll={handleClearAll}
							onContinue={handleContinue}
						/>
					)}
					{view === 'form' && (
						<NewslettersPageSignUpTrayForm
							selectedNewsletters={selectedNewsletters}
							email={email}
							status={status}
							onEmailChange={handleEmailChange}
							onSubmit={(event) => void handleSubmit(event)}
							onCollapse={handleCollapse}
							marketingOptIn={
								showMarketingToggle ? marketingOptIn : undefined
							}
							onMarketingOptInChange={setMarketingOptIn}
							isSignedIn={isSignedIn}
						>
							{useReCaptcha &&
								captchaSiteKey !== undefined &&
								captchaSiteKey !== '' && (
									<div
										css={
											visibleRecaptcha
												? visibleRecaptchaStyles
												: invisibleRecaptchaStyles
										}
									>
										<ReactGoogleRecaptcha
											sitekey={captchaSiteKey}
											ref={reCaptchaRef}
											onError={handleCaptchaError}
											size={
												visibleRecaptcha
													? 'normal'
													: 'invisible'
											}
										/>
									</div>
								)}
						</NewslettersPageSignUpTrayForm>
					)}
					{view === 'confirmation' && (
						<NewslettersPageSignUpTrayConfirmation
							onClose={handleCloseConfirmation}
						/>
					)}
				</section>
			)}
		</>
	);
};
