import type { DCRNewslettersPageType } from '../types/newslettersPage';

type NewslettersPageRecaptchaConfig = Pick<
	DCRNewslettersPageType['config'],
	'switches' | 'googleRecaptchaSiteKey' | 'googleRecaptchaSiteKeyVisible'
>;

export type NewslettersPageRecaptchaSettings = {
	/** Whether sign-ups should be protected by reCAPTCHA at all */
	useReCaptcha: boolean;
	/** Whether to show the visible (checkbox) reCAPTCHA rather than the invisible one */
	visibleRecaptcha: boolean;
	/** The site key matching the chosen reCAPTCHA type */
	captchaSiteKey?: string;
};

/**
 * The reCAPTCHA settings for the newsletters pages, worked out from the
 * `emailSignupRecaptcha` and `manyNewsletterVisibleRecaptcha` switches.
 *
 * The visible reCAPTCHA uses its own site key, falling back to the
 * invisible one (`googleRecaptchaSiteKey`) if it isn't set.
 */
export const getNewslettersPageRecaptchaSettings = ({
	switches,
	googleRecaptchaSiteKey,
	googleRecaptchaSiteKeyVisible,
}: NewslettersPageRecaptchaConfig): NewslettersPageRecaptchaSettings => {
	const visibleRecaptcha = switches.manyNewsletterVisibleRecaptcha === true;

	return {
		useReCaptcha: switches.emailSignupRecaptcha === true,
		visibleRecaptcha,
		captchaSiteKey:
			(visibleRecaptcha
				? googleRecaptchaSiteKeyVisible
				: googleRecaptchaSiteKey) ?? googleRecaptchaSiteKey,
	};
};
