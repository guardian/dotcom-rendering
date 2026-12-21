import { allModes } from '../../.storybook/modes';
import preview from '../../.storybook/preview';
import { AllNewslettersAU } from '../../fixtures/generated/fe-newsletters/AllNewslettersAU';
import { AllNewslettersUK } from '../../fixtures/generated/fe-newsletters/AllNewslettersUK';
import { enhanceNewslettersPage } from '../model/enhance-newsletters-page';
import { NewslettersPageGroups } from './NewslettersPageGroups';

const meta = preview.meta({
	component: NewslettersPageGroups,
	title: 'Components/NewslettersPageGroups',
	parameters: {
		layout: 'fullscreen',
		chromatic: {
			modes: {
				'vertical mobile': allModes['vertical mobile'],
				'vertical tablet': allModes['vertical tablet'],
				'vertical desktop': allModes['vertical desktop'],
				'vertical wide': allModes['vertical wide'],
			},
		},
	},
});

/** The UK edition: one titled group per topic */
export const UKEdition = meta.story({
	args: {
		groupedNewsletters:
			enhanceNewslettersPage(AllNewslettersUK).groupedNewsletters,
	},
});

/**
 * The Australia edition splits each topic across several groups with a
 * blank title. These are shown as one section per topic.
 */
export const AUEdition = meta.story({
	args: {
		groupedNewsletters:
			enhanceNewslettersPage(AllNewslettersAU).groupedNewsletters,
	},
});
