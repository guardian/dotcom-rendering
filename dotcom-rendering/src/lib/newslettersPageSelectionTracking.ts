import { submitComponentEvent } from '../client/ophan/ophan';
import type { RenderingTarget } from '../types/renderingTarget';
import { newslettersPageRedesignExperiment } from './newslettersPageRedesignExperiment';

/**
 * Only readers in the variant group see the redesigned page, so its events
 * are always tagged with the variant group.
 */
const abTest = {
	name: newslettersPageRedesignExperiment.name,
	variant: newslettersPageRedesignExperiment.variant,
};

export const NEWSLETTERS_PAGE_SIGN_UP_TRAY_COMPONENT_ID =
	'DCR NewslettersPageSignUpTray';

/**
 * Sends a `newsletter-selected` or `newsletter-deselected` event to Ophan
 * when a reader taps a card's button. The component id matches the card's
 * `card-viewed` event so the two can be joined.
 */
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

/**
 * Sends a `clear-all` event to Ophan when a reader taps "Clear all" in the
 * sign-up tray, with the number of newsletters that were cleared.
 */
export const trackClearAllNewsletters = ({
	newslettersCleared,
	renderingTarget,
}: {
	newslettersCleared: number;
	renderingTarget: RenderingTarget;
}): void => {
	void submitComponentEvent(
		{
			component: {
				componentType: 'NEWSLETTER_SUBSCRIPTION',
				id: NEWSLETTERS_PAGE_SIGN_UP_TRAY_COMPONENT_ID,
			},
			action: 'CLICK',
			value: JSON.stringify({
				eventDescription: 'clear-all',
				newslettersCleared,
				timestamp: Date.now(),
			}),
			abTest,
		},
		renderingTarget,
	);
};
