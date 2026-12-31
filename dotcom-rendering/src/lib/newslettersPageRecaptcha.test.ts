import { getNewslettersPageRecaptchaSettings } from './newslettersPageRecaptcha';

const googleRecaptchaSiteKey = 'invisible-site-key';
const googleRecaptchaSiteKeyVisible = 'visible-site-key';

describe('getNewslettersPageRecaptchaSettings', () => {
	it.each([
		{
			switches: {},
			expected: {
				useReCaptcha: false,
				visibleRecaptcha: false,
				captchaSiteKey: googleRecaptchaSiteKey,
			},
		},
		{
			switches: { emailSignupRecaptcha: true },
			expected: {
				useReCaptcha: true,
				visibleRecaptcha: false,
				captchaSiteKey: googleRecaptchaSiteKey,
			},
		},
		{
			switches: { manyNewsletterVisibleRecaptcha: true },
			expected: {
				useReCaptcha: false,
				visibleRecaptcha: true,
				captchaSiteKey: googleRecaptchaSiteKeyVisible,
			},
		},
		{
			switches: {
				emailSignupRecaptcha: true,
				manyNewsletterVisibleRecaptcha: true,
			},
			expected: {
				useReCaptcha: true,
				visibleRecaptcha: true,
				captchaSiteKey: googleRecaptchaSiteKeyVisible,
			},
		},
		{
			switches: {
				emailSignupRecaptcha: false,
				manyNewsletterVisibleRecaptcha: false,
			},
			expected: {
				useReCaptcha: false,
				visibleRecaptcha: false,
				captchaSiteKey: googleRecaptchaSiteKey,
			},
		},
	])('handles switches $switches', ({ switches, expected }) => {
		expect(
			getNewslettersPageRecaptchaSettings({
				switches,
				googleRecaptchaSiteKey,
				googleRecaptchaSiteKeyVisible,
			}),
		).toEqual(expected);
	});

	it('falls back to googleRecaptchaSiteKey when the visible key is missing', () => {
		expect(
			getNewslettersPageRecaptchaSettings({
				switches: {
					emailSignupRecaptcha: true,
					manyNewsletterVisibleRecaptcha: true,
				},
				googleRecaptchaSiteKey,
			}),
		).toEqual({
			useReCaptcha: true,
			visibleRecaptcha: true,
			captchaSiteKey: googleRecaptchaSiteKey,
		});
	});

	it('has no site key when neither key is set', () => {
		expect(
			getNewslettersPageRecaptchaSettings({
				switches: {
					emailSignupRecaptcha: true,
					manyNewsletterVisibleRecaptcha: true,
				},
			}).captchaSiteKey,
		).toBeUndefined();
	});

	it('does not use the visible key for the invisible reCAPTCHA', () => {
		expect(
			getNewslettersPageRecaptchaSettings({
				switches: { emailSignupRecaptcha: true },
				googleRecaptchaSiteKeyVisible,
			}).captchaSiteKey,
		).toBeUndefined();
	});
});
