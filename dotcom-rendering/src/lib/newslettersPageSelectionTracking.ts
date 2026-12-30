import { submitComponentEvent } from '../client/ophan/ophan';
import type { RenderingTarget } from '../types/renderingTarget';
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
