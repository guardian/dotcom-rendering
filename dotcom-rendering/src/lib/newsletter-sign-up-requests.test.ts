import { submitComponentEvent } from '../client/ophan/ophan';
import { jestMockFetch } from './mockRESTCallsInJest';
import {
	reportTrackingEvent,
	requestMultipleSignUps,
	requestSingleSignUp,
} from './newsletter-sign-up-requests';

jest.mock('../client/ophan/ophan', () => ({
	submitComponentEvent: jest.fn(),
}));

const mockSubmitComponentEvent = submitComponentEvent as jest.MockedFunction<
	typeof submitComponentEvent
>;

const FAKE_WINDOW = {
	location: {
		origin: 'www.example.com',
		pathname: '/sample-page',
	},
	guardian: {
		config: {
			page: {
				googleRecaptchaSiteKey: 'TEST_RECAPTCHA_SITE_KEY',
				ajaxUrl: 'https://api.nextgen.guardianapps.co.uk',
			},
			switches: {
				emailSignupRecaptcha: true,
			},
		},
		ophan: {
			pageViewId: 'abc-123',
		},
	},
};

const FAKE_WINDOW_NO_RECAPTCHA = {
	...FAKE_WINDOW,
	guardian: {
		...FAKE_WINDOW.guardian,
		config: {
			...FAKE_WINDOW.guardian.config,
			switches: {
				emailSignupRecaptcha: false,
			},
		},
	},
};

const TEST_EMAIL = 'test@example.com';
const TEST_NEWSLETTER_IDS: [string, string] = ['id-one', 'id-two'];
const TEST_RECAPTCHA_TOKEN = 'FAKE_TOKEN_FOR_PASSING';

describe('requestMultipleSignUps', () => {
	let windowSpy: jest.SpyInstance;

	beforeEach(() => {
		windowSpy = jest.spyOn(window, 'window', 'get');
		jestMockFetch();
	});

	afterEach(() => {
		windowSpy.mockRestore();
	});

	const setWindow = (windowData: { [key: string]: unknown }) =>
		windowSpy.mockImplementation(() => windowData);

	it('makes a form-urlencoded POST request to /email/many', async () => {
		setWindow(FAKE_WINDOW);
		await requestMultipleSignUps(
			TEST_EMAIL,
			TEST_NEWSLETTER_IDS,
			TEST_RECAPTCHA_TOKEN,
			true,
		);
		const [url, requestInit]: [string, RequestInit | undefined] = (
			global.fetch as jest.Mock
		).mock.calls[0];

		const method = requestInit?.method;
		const headers = (requestInit?.headers ?? {}) as Record<string, unknown>;

		expect(url).toBe(
			`${FAKE_WINDOW.guardian.config.page.ajaxUrl}/email/many`,
		);
		expect(method).toBe('POST');
		expect(headers['Accept']).toEqual('application/json');
		expect(headers['Content-Type']).toEqual(
			'application/x-www-form-urlencoded',
		);
	});

	it('encodes its arguments with the refViewId and page reference in the body', async () => {
		setWindow(FAKE_WINDOW);

		await requestMultipleSignUps(
			TEST_EMAIL,
			TEST_NEWSLETTER_IDS,
			TEST_RECAPTCHA_TOKEN,
			true,
		);

		const [, requestInit]: [string, RequestInit | undefined] = (
			global.fetch as jest.Mock
		).mock.calls[0];

		const decodedEntries = decodeURIComponent(
			// eslint-disable-next-line @typescript-eslint/no-base-to-string -- just a test
			requestInit?.body?.toString() ?? '',
		).split('&');

		expect(decodedEntries).toContainEqual(`email=${TEST_EMAIL}`);
		expect(decodedEntries).toContainEqual(
			`listNames[0]=${TEST_NEWSLETTER_IDS[0]}`,
		);
		expect(decodedEntries).toContainEqual(
			`listNames[1]=${TEST_NEWSLETTER_IDS[1]}`,
		);
		expect(decodedEntries).toContainEqual(
			`g-recaptcha-response=${TEST_RECAPTCHA_TOKEN}`,
		);
		expect(decodedEntries).toContainEqual(
			`refViewId=${FAKE_WINDOW.guardian.ophan.pageViewId}`,
		);
		expect(decodedEntries).toContainEqual(
			`ref=${FAKE_WINDOW.location.origin}${FAKE_WINDOW.location.pathname}`,
		);
	});

	it('will omit the recaptchaToken if the emailSignupRecaptcha is false', async () => {
		setWindow(FAKE_WINDOW_NO_RECAPTCHA);

		await requestMultipleSignUps(
			TEST_EMAIL,
			TEST_NEWSLETTER_IDS,
			TEST_RECAPTCHA_TOKEN,
		);
		const [, requestInit]: [string, RequestInit | undefined] = (
			global.fetch as jest.Mock
		).mock.calls[0];

		const decodedBody = decodeURIComponent(
			// eslint-disable-next-line @typescript-eslint/no-base-to-string -- just a test
			requestInit?.body?.toString() ?? '',
		);

		expect(decodedBody.includes(TEST_EMAIL)).toBe(true);
		expect(decodedBody.includes(TEST_RECAPTCHA_TOKEN)).toBe(false);
	});
});

describe('requestSingleSignUp', () => {
	let windowSpy: jest.SpyInstance;

	beforeEach(() => {
		windowSpy = jest.spyOn(window, 'window', 'get');
		jestMockFetch();
	});

	afterEach(() => {
		windowSpy.mockRestore();
	});

	const setWindow = (windowData: { [key: string]: unknown }) =>
		windowSpy.mockImplementation(() => windowData);

	it('makes a form-urlencoded POST request to /email', async () => {
		setWindow(FAKE_WINDOW);
		await requestSingleSignUp(
			TEST_EMAIL,
			TEST_NEWSLETTER_IDS[0],
			TEST_RECAPTCHA_TOKEN,
		);
		const [url, requestInit]: [string, RequestInit | undefined] = (
			global.fetch as jest.Mock
		).mock.calls[0];
		const method = requestInit?.method;
		const headers = (requestInit?.headers ?? {}) as Record<string, unknown>;

		expect(url).toBe(`${FAKE_WINDOW.guardian.config.page.ajaxUrl}/email`);
		expect(method).toBe('POST');
		expect(headers['Accept']).toEqual('application/json');
		expect(headers['Content-Type']).toEqual(
			'application/x-www-form-urlencoded',
		);
	});

	it('encodes its arguments with the refViewId and page reference in the body', async () => {
		setWindow(FAKE_WINDOW);

		await requestSingleSignUp(
			TEST_EMAIL,
			TEST_NEWSLETTER_IDS[0],
			TEST_RECAPTCHA_TOKEN,
		);

		const [, requestInit]: [string, RequestInit | undefined] = (
			global.fetch as jest.Mock
		).mock.calls[0];

		const decodedEntries = decodeURIComponent(
			// eslint-disable-next-line @typescript-eslint/no-base-to-string -- just a test
			requestInit?.body?.toString() ?? '',
		).split('&');

		expect(decodedEntries).toContainEqual(`email=${TEST_EMAIL}`);
		expect(decodedEntries).toContainEqual(
			`listName=${TEST_NEWSLETTER_IDS[0]}`,
		);
		expect(decodedEntries).toContainEqual(
			`g-recaptcha-response=${TEST_RECAPTCHA_TOKEN}`,
		);
		expect(decodedEntries).toContainEqual(
			`refViewId=${FAKE_WINDOW.guardian.ophan.pageViewId}`,
		);
		expect(decodedEntries).toContainEqual(
			`ref=${FAKE_WINDOW.location.origin}${FAKE_WINDOW.location.pathname}`,
		);
	});

	it('will omit the recaptchaToken if the emailSignupRecaptcha is false', async () => {
		setWindow(FAKE_WINDOW_NO_RECAPTCHA);

		await requestSingleSignUp(
			TEST_EMAIL,
			TEST_NEWSLETTER_IDS[0],
			TEST_RECAPTCHA_TOKEN,
		);
		const [, requestInit]: [string, RequestInit | undefined] = (
			global.fetch as jest.Mock
		).mock.calls[0];

		const decodedBody = decodeURIComponent(
			// eslint-disable-next-line @typescript-eslint/no-base-to-string -- just a test
			requestInit?.body?.toString() ?? '',
		);

		expect(decodedBody.includes(TEST_EMAIL)).toBe(true);
		expect(decodedBody.includes(TEST_RECAPTCHA_TOKEN)).toBe(false);
	});
});

describe('reportTrackingEvent', () => {
	const timestamp = Date.UTC(2026, 11, 23);

	beforeEach(() => {
		jest.clearAllMocks();
		jest.spyOn(Date, 'now').mockReturnValue(timestamp);
	});

	afterEach(() => jest.restoreAllMocks());

	it('sends the same event as before when no abTest is given', () => {
		reportTrackingEvent('ManyNewsletterSignUp', 'form-submit', 'Web', {
			listIds: [1, 2],
		});

		expect(mockSubmitComponentEvent).toHaveBeenCalledTimes(1);
		const [event, renderingTarget] =
			mockSubmitComponentEvent.mock.calls[0]!;
		expect(renderingTarget).toBe('Web');
		expect(event).toEqual({
			component: {
				componentType: 'NEWSLETTER_SUBSCRIPTION',
				id: 'ManyNewsletterSignUp',
			},
			action: 'CLICK',
			value: expect.any(String),
		});
		expect(JSON.parse(event.value ?? '{}')).toEqual({
			listIds: [1, 2],
			message: 'form-submit',
			timestamp,
		});
	});

	it('adds the abTest to the event, leaving the payload unchanged', () => {
		const abTest = {
			name: 'newsletters-page-redesign',
			variant: 'control',
		};

		// Same arguments as the test above, plus an abTest, so the only
		// difference in the resulting event should be the abTest field.
		reportTrackingEvent(
			'ManyNewsletterSignUp',
			'form-submit',
			'Web',
			{ listIds: [1, 2] },
			abTest,
		);

		const [event] = mockSubmitComponentEvent.mock.calls[0]!;
		expect(event).toEqual({
			component: {
				componentType: 'NEWSLETTER_SUBSCRIPTION',
				id: 'ManyNewsletterSignUp',
			},
			action: 'CLICK',
			value: expect.any(String),
			abTest,
		});
		expect(JSON.parse(event.value ?? '{}')).toEqual({
			listIds: [1, 2],
			message: 'form-submit',
			timestamp,
		});
	});

	it.each([
		{ description: 'success-response', action: 'SUBSCRIBE' },
		{ description: 'failure-response', action: 'RETURN' },
	] as const)(
		'adds the abTest to $description events',
		({ description, action }) => {
			const abTest = {
				name: 'newsletters-page-redesign',
				variant: 'control',
			};

			reportTrackingEvent(
				'ManyNewsletterSignUp',
				description,
				'Web',
				{ listIds: [1] },
				abTest,
			);

			const [event] = mockSubmitComponentEvent.mock.calls[0]!;
			expect(event).toMatchObject({ action, abTest });
			expect(JSON.parse(event.value ?? '{}')).toEqual({
				listIds: [1],
				message: description,
				timestamp,
			});
		},
	);

	it('adds the abTest to events without extra details', () => {
		const abTest = {
			name: 'newsletters-page-redesign',
			variant: 'control',
		};

		reportTrackingEvent(
			'ManyNewsletterSignUp',
			'captcha-execute',
			'Web',
			undefined,
			abTest,
		);

		const [event] = mockSubmitComponentEvent.mock.calls[0]!;
		expect(event).toMatchObject({ action: 'EXPAND', abTest });
		expect(JSON.parse(event.value ?? '{}')).toEqual({
			message: 'captcha-execute',
			timestamp,
		});
	});
});
