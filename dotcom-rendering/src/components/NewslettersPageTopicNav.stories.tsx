import { allModes } from '../../.storybook/modes';
import preview from '../../.storybook/preview';
import { AllNewslettersUK } from '../../fixtures/generated/fe-newsletters/AllNewslettersUK';
import { getNewslettersPageSections } from '../lib/newslettersPageSections';
import { enhanceNewslettersPage } from '../model/enhance-newsletters-page';
import { NewslettersPageTopicNav } from './NewslettersPageTopicNav.island';

const meta = preview.meta({
	component: NewslettersPageTopicNav,
	title: 'Components/NewslettersPageTopicNav',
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

/**
 * The pills scroll sideways, with a fade, where they don't all fit.
 */
export const UKEdition = meta.story({
	args: {
		topics: getNewslettersPageSections(
			enhanceNewslettersPage(AllNewslettersUK).groupedNewsletters,
		)
			.filter(({ title }) => title !== '')
			.map(({ id, title }) => ({ id, title })),
	},
});
