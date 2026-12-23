import type { AbTest, TAction } from '@guardian/ophan-tracker-js';
import { submitComponentEvent } from '../client/ophan/ophan';
import type { RenderingTarget } from '../types/renderingTarget';

const buildNewsletterSignUpFormData = (
	emailAddress: string,
	newsletterIdOrList: string | string[],
	recaptchaToken: string,
	marketingOptIn?: boolean,
	marketingOptInHidden?: boolean,
): FormData => {
	const pageRef = window.location.origin + window.location.pathname;
	const refViewId = window.guardian.ophan?.pageViewId ?? '';

	const formData = new FormData();
	formData.append('email', emailAddress);
	formData.append('csrfToken', ''); // TO DO - PR on form handlers in frontend/identity to see how/if this is needed

	if (Array.isArray(newsletterIdOrList)) {
		for (const [index, newsletterId] of newsletterIdOrList.entries()) {
			formData.append(`listNames[${index}]`, newsletterId);
		}
	} else {
		formData.append('listName', newsletterIdOrList);
	}

	formData.append('ref', pageRef);
	formData.append('refViewId', refViewId);
	formData.append('name', '');
	if (window.guardian.config.switches.emailSignupRecaptcha) {
		formData.append('g-recaptcha-response', recaptchaToken);
	}

	if (marketingOptIn !== undefined) {
		formData.append('marketing', marketingOptIn ? 'true' : 'false');
	}

	if (marketingOptInHidden === true) {
		formData.append('marketingOptInHidden', 'true');
	}

	return formData;
};

const postFormData = async (
	endpoint: string,
	formData: FormData,
): Promise<Response> => {
	const requestBodyStrings: string[] = [];

	for (const [key, value] of formData.entries()) {
		requestBodyStrings.push(
			`${encodeURIComponent(key)}=${encodeURIComponent(
				// eslint-disable-next-line @typescript-eslint/no-base-to-string -- people can still sign up (apparently)
				value.toString(),
			)}`,
		);
	}

	return fetch(endpoint, {
		method: 'POST',
		body: requestBodyStrings.join('&'),
		headers: {
			Accept: 'application/json',
			'Content-Type': 'application/x-www-form-urlencoded',
		},
	});
};

export const requestMultipleSignUps = async (
	emailAddress: string,
	newsletterIds: string[],
	recaptchaToken: string,
	marketingOptIn?: boolean,
	marketingOptInHidden?: boolean,
): Promise<Response> => {
	const data = buildNewsletterSignUpFormData(
		emailAddress,
		newsletterIds,
		recaptchaToken,
		marketingOptIn,
		marketingOptInHidden,
	);

	return await postFormData(
		window.guardian.config.page.ajaxUrl + '/email/many',
		data,
	);
};

export const requestSingleSignUp = async (
	emailAddress: string,
	newsletterId: string,
	recaptchaToken: string,
	marketingOptIn?: boolean,
): Promise<Response> => {
	const data = buildNewsletterSignUpFormData(
		emailAddress,
		newsletterId,
		recaptchaToken,
		marketingOptIn,
	);

	return await postFormData(
		window.guardian.config.page.ajaxUrl + '/email',
		data,
	);
};

export type TrackingEventDescription =
	| 'captcha-success'
	| 'captcha-failure'
	| 'captcha-error'
	| 'captcha-execute'
	| 'captcha-not-loaded-when-needed'
	| 'form-submit'
	| 'failure-response'
	| 'success-response';

const trackingEventDescriptionToOphanAction = (
	description: TrackingEventDescription,
): TAction => {
	switch (description) {
		case 'captcha-success':
		case 'captcha-failure':
			return 'ANSWER';
		case 'captcha-error':
			return 'CLOSE';
		case 'captcha-execute':
			return 'EXPAND';
		case 'captcha-not-loaded-when-needed':
			return 'CLOSE';
		case 'form-submit':
			return 'CLICK';
		case 'failure-response':
			return 'RETURN';
		case 'success-response':
			return 'SUBSCRIBE';
	}
};

export type TrackingEventExtraDetails = Partial<
	Record<string, string | string[] | number | number[]>
>;

export const reportTrackingEvent = (
	componentName: string,
	eventDescription: TrackingEventDescription,
	renderingTarget: RenderingTarget,
	extraDetails?: TrackingEventExtraDetails,
	abTest?: AbTest,
): void => {
	const payload = {
		...extraDetails,
		message: eventDescription,
		timestamp: Date.now(),
	};
	void submitComponentEvent(
		{
			component: {
				componentType: 'NEWSLETTER_SUBSCRIPTION',
				id: componentName,
			},
			action: trackingEventDescriptionToOphanAction(eventDescription),
			value: JSON.stringify(payload),
			...(abTest && { abTest }),
		},
		renderingTarget,
	);
};
