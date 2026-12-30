import { allModes } from '../../.storybook/modes';
import preview from '../../.storybook/preview';
import { NewslettersPageSignUpTraySelection } from './NewslettersPageSignUpTraySelection';

const meta = preview.meta({
	component: NewslettersPageSignUpTraySelection,
	title: 'Components/NewslettersPageSignUpTraySelection',
	parameters: {
		chromatic: {
			modes: {
				'vertical mobile': allModes['vertical mobile'],
				'vertical phablet': allModes['vertical phablet'],
				'vertical tablet': allModes['vertical tablet'],
				'vertical desktop': allModes['vertical desktop'],
				'vertical leftCol': allModes['vertical leftCol'],
				'vertical wide': allModes['vertical wide'],
			},
		},
	},
	args: {
		onClearAll: () => undefined,
		onContinue: () => undefined,
	},
});

const newsletters = [
	{
		identityName: 'saturday-edition',
		name: 'Saturday Edition',
		illustrationSquare:
			'https://media.guim.co.uk/efd4be7a85fd7fb5118c712b7087c758bbf45e6b/0_0_1000_1000/500.jpg',
	},
	{
		identityName: 'breaking-news-us',
		name: 'Breaking News US',
		illustrationSquare:
			'https://media.guim.co.uk/10b4e02333ee97ecf51d5e814fd324a88832fb17/1177_0_2998_3000/2998.jpg',
	},
	{ identityName: 'first-edition', name: 'First Edition' },
	{ identityName: 'morning-mail', name: 'Morning Mail' },
	{ identityName: 'the-long-read', name: 'The Long Read' },
	{ identityName: 'fashion-statement', name: 'Fashion Statement' },
];

/** Figma: `Number of newsletters = 1` */
export const OneSelected = meta.story({
	args: { selectedNewsletters: newsletters.slice(0, 1) },
});

/** Two thumbnails and no `+N` pill */
export const TwoSelected = meta.story({
	args: { selectedNewsletters: newsletters.slice(0, 2) },
});

/** Figma: `Number of newsletters = >2`, two thumbnails and a `+4` pill */
export const SixSelected = meta.story({
	args: { selectedNewsletters: newsletters },
});

/** A newsletter without an image falls back to the newsletter icon */
export const WithoutImages = meta.story({
	args: { selectedNewsletters: newsletters.slice(2, 5) },
});
