import { allModes } from '../../.storybook/modes';
import preview from '../../.storybook/preview';
import { NewslettersPageHeader } from './NewslettersPageHeader';

const meta = preview.meta({
	component: NewslettersPageHeader,
	title: 'Components/NewslettersPageHeader',
	parameters: {
		chromatic: {
			modes: {
				'vertical mobile': allModes['vertical mobile'],
				'vertical phablet': allModes['vertical phablet'],
				'vertical tablet': allModes['vertical tablet'],
				'vertical desktop': allModes['vertical desktop'],
				'vertical wide': allModes['vertical wide'],
			},
		},
	},
});

export const Default = meta.story({
	args: {
		newsletterCount: 62,
		idUrl: 'https://profile.theguardian.com',
		mmaUrl: 'https://manage.theguardian.com',
		canonicalUrl: 'https://www.theguardian.com/email-newsletters',
	},
});
