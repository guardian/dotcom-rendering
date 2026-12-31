import { act, renderHook, waitFor } from '@testing-library/react';
import { Response as NodeFetchResponse } from 'node-fetch';
import { useAuthStatus, useIsSignedIn } from './useAuthStatus';
import { useBrowserId } from './useBrowserId';
import { useNewsletterSignupForm } from './useNewsletterSignupForm';

jest.mock('./newsletterSignupTracking', () => ({
	EVENT_DESCRIPTION_TO_ACTION: {},
	sendNewsletterSignupEvent: jest.fn(),
}));

jest.mock('./useAuthStatus', () => ({
	useAuthStatus: jest.fn(),
	useIsSignedIn: jest.fn(),
}));

jest.mock('./useBrowserId', () => ({
	useBrowserId: jest.fn(),
}));

const mockFetch = jest.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>();

const submitNewsletterSignup = async (
	registrationPlatform?: string,
): Promise<URLSearchParams> => {
	const { result } = renderHook(() =>
		useNewsletterSignupForm(
			'morning-briefing',
			'Web',
			'test-component',
			undefined,
			false,
			registrationPlatform,
		),
	);

	act(() => {
		result.current.handleEmailChange('reader@example.com');
		result.current.handleCaptchaComplete('test-captcha-token');
	});

	await waitFor(() => {
		expect(global.fetch).toHaveBeenCalledTimes(1);
	});

	const requestInit = mockFetch.mock.calls[0]?.[1];
	if (!requestInit) {
		throw new Error(
			'Expected the newsletter request to include its options',
		);
	}
	const requestBody: unknown = requestInit.body;
	if (typeof requestBody !== 'string') {
		throw new Error(
			'Expected the newsletter request body to be form-encoded',
		);
	}

	return new URLSearchParams(requestBody);
};

describe('useNewsletterSignupForm registration platform', () => {
	beforeEach(() => {
		jest.clearAllMocks();

		jest.mocked(useAuthStatus).mockReturnValue({ kind: 'SignedOut' });
		jest.mocked(useIsSignedIn).mockReturnValue(false);
		jest.mocked(useBrowserId).mockReturnValue('test-browser-id');

		Object.assign(window.guardian.config.page, {
			ajaxUrl: 'https://api.example.test',
			googleRecaptchaSiteKey: 'test-site-key',
		});
		window.guardian.config.switches.emailSignupRecaptcha = false;
		mockFetch.mockResolvedValue(
			new NodeFetchResponse(null, { status: 200 }) as unknown as Response,
		);
		global.fetch = mockFetch;
	});

	it('includes the explicitly supplied registration platform', async () => {
		const params = await submitNewsletterSignup('newsletterbanner');

		expect(params.get('registration-platform')).toBe('newsletterbanner');
	});

	it('omits registration platform when none was supplied', async () => {
		const params = await submitNewsletterSignup();

		expect(params.has('registration-platform')).toBe(false);
	});
});
