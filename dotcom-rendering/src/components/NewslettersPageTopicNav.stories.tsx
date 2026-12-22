import { allModes } from '../../.storybook/modes';
import preview from '../../.storybook/preview';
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
		topics: [
			{ id: 'topic-1-get-started', title: 'Get started' },
			{ id: 'topic-2-in-depth', title: 'In depth' },
			{ id: 'topic-3-culture-picks', title: 'Culture picks' },
			{ id: 'topic-4-weekend-reads', title: 'Weekend reads' },
			{ id: 'topic-5-the-world-explained', title: 'The world explained' },
			{ id: 'topic-6-sport', title: 'Sport' },
			{ id: 'topic-7-in-brief', title: 'In brief' },
			{
				id: 'topic-8-international-correspondents',
				title: 'International correspondents',
			},
			{ id: 'topic-9-limited-series', title: 'Limited series' },
		],
	},
});
