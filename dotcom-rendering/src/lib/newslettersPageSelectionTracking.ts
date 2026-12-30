import { submitComponentEvent } from '../client/ophan/ophan';
import type { RenderingTarget } from '../types/renderingTarget';
import {
	reportTrackingEvent,
	type TrackingEventDescription,
	type TrackingEventExtraDetails,
} from './newsletter-sign-up-requests';
import { newslettersPageRedesignExperiment } from './newslettersPageRedesignExperiment';

/** Only the variant group sees the redesigned page */
const abTest = {
	name: newslettersPageRedesignExperiment.name,
	variant: newslettersPageRedesignExperiment.variant,
};

export const NEWSLETTERS_PAGE_SIGN_UP_TRAY_COMPONENT_ID =
	'DCR NewslettersPageSignUpTray';

/** The component id matches the card's `card-viewed` event */
export const trackNewsletterSelectionChange = ({
	identityName,
	isSelected,
	section,
	renderingTarget,
}: {
	identityName: string;
	/** Whether the newsletter is selected after the tap */
	isSelected: boolean;
	section: string;
	renderingTarget: RenderingTarget;
}): void => {
	void submitComponentEvent(
		{
			component: {
				componentType: 'CARD',
				id: `DCR NewsletterCard ${identityName}`,
			},
			action: 'CLICK',
			value: JSON.stringify({
				eventDescription: isSelected
					? 'newsletter-selected'
					: 'newsletter-deselected',
				newsletterId: identityName,
				section,
				timestamp: Date.now(),
			}),
			abTest,
		},
		renderingTarget,
	);
};

type TrayInteraction =
	| { eventDescription: 'clear-all'; newslettersCleared: number }
	| { eventDescription: 'collapse-form'; newslettersSelected: number }
	| { eventDescription: 'close-confirmation' };

export const trackTrayInteraction = ({
	renderingTarget,
	...interaction
}: TrayInteraction & { renderingTarget: RenderingTarget }): void => {
	void submitComponentEvent(
		{
			component: {
				componentType: 'NEWSLETTER_SUBSCRIPTION',
				id: NEWSLETTERS_PAGE_SIGN_UP_TRAY_COMPONENT_ID,
			},
			action:
				interaction.eventDescription === 'clear-all'
					? 'CLICK'
					: 'CLOSE',
			value: JSON.stringify({
				...interaction,
				timestamp: Date.now(),
			}),
			abTest,
		},
		renderingTarget,
	);
};

/**
 * Sends the sign-up form's submit, response and reCAPTCHA events to Ophan.
 * The event name is under `message`, as for the other newsletter sign-up
 * forms, and also under `eventDescription`, as for the tray's other events.
 */
export const trackSignUpTrayEvent = ({
	eventDescription,
	details,
	renderingTarget,
}: {
	eventDescription: TrackingEventDescription;
	details?: TrackingEventExtraDetails;
	renderingTarget: RenderingTarget;
}): void =>
	reportTrackingEvent(
		NEWSLETTERS_PAGE_SIGN_UP_TRAY_COMPONENT_ID,
		eventDescription,
		renderingTarget,
		{ ...details, eventDescription },
		abTest,
	);
