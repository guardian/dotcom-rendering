import { allModes } from '../../.storybook/modes';
import preview from '../../.storybook/preview';
import type { Newsletter } from '../types/content';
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

const newsletter = (
	identityName: string,
	name: string,
	frequency: string,
	description: string,
	illustrationSquare?: string,
): Newsletter => ({
	listId: 1,
	identityName,
	name,
	frequency,
	description,
	illustrationSquare,
	successDescription: '',
	theme: 'news',
	group: '',
});

const illustration =
	'https://media.guim.co.uk/efd4be7a85fd7fb5118c712b7087c758bbf45e6b/0_0_1000_1000/500.jpg';

/**
 * Sections with 4, 3 and 6 newsletters show a full desktop row, a partial
 * row, and a section that wraps onto a second row.
 */
export const Default = meta.story({
	args: {
		groupedNewsletters: {
			groups: [
				{
					title: 'Get started',
					newsletters: [
						newsletter(
							'morning-briefing',
							'First Edition',
							'Every weekday',
							"Archie Bland and Nimo Omer take you through the day's top stories.",
							illustration,
						),
						newsletter(
							'saturday-edition',
							'Saturday Edition',
							'Weekly',
							"An exclusive roundup of the week's best Guardian journalism from the editor-in-chief, Katharine Viner, free to your inbox every Saturday.",
							illustration,
						),
						newsletter(
							'the-long-read',
							'The Long Read',
							'Weekly',
							'Lose yourself in a great story.',
							illustration,
						),
						newsletter(
							'breaking-news-uk',
							'Breaking News UK',
							'Around 2-3 times a day',
							'Get the most important news as it breaks.',
						),
					],
				},
				{
					title: 'In depth',
					subtitle: 'Expert analysis and opinion',
					newsletters: [
						newsletter(
							'the-long-wave',
							'The Long Wave',
							'Weekly',
							'Global news and culture, through a Black lens.',
							illustration,
						),
						newsletter(
							'this-is-europe',
							'This is Europe',
							'Weekly',
							'The most pressing stories and debates for Europeans.',
							illustration,
						),
						newsletter(
							'long-name',
							'The Europe and Middle East morning briefing newsletter',
							'Every weekday',
							'A long description that wraps over several lines to check that text never overlaps the image or the sign-up button in a narrow column.',
						),
					],
				},
				{
					title: 'Culture',
					newsletters: [
						'Film Weekly',
						'Sleeve Notes',
						'Bookmarks',
						'Hear Here',
						'What’s On',
						'Design Review',
					].map((name, index) =>
						newsletter(
							`culture-${index}`,
							name,
							'Weekly',
							`${name}: the best of culture, every week.`,
							index % 2 === 0 ? illustration : undefined,
						),
					),
				},
			],
		},
	},
});

/**
 * Some editions (e.g. Australia) split a topic across groups with a blank
 * title. These are shown as one section.
 */
export const BlankTitledGroups = meta.story({
	args: {
		groupedNewsletters: {
			groups: [
				{
					title: 'Australian news and politics',
					newsletters: [
						newsletter(
							'morning-mail',
							'Morning Mail',
							'Every weekday',
							'Get early news, analysis and exclusives.',
							illustration,
						),
						newsletter(
							'politics-really',
							'Politics, really',
							'Weekly',
							'The week in Australian politics.',
						),
					],
				},
				{
					title: ' ',
					newsletters: [
						newsletter(
							'weekly-beast',
							'The Weekly Beast',
							'Weekly',
							'The week in Australian media.',
							illustration,
						),
						newsletter(
							'clear-air-australia',
							'Clear Air',
							'Weekly',
							'Climate and environment news.',
						),
					],
				},
			],
		},
	},
});
