import { userEvent, within } from 'storybook/test';
import { allModes } from '../../.storybook/modes';
import preview from '../../.storybook/preview';
import { AllNewslettersAU } from '../../fixtures/generated/fe-newsletters/AllNewslettersAU';
import { AllNewslettersUK } from '../../fixtures/generated/fe-newsletters/AllNewslettersUK';
import { clearSelection } from '../lib/newslettersPageSelection';
import { enhanceNewslettersPage } from '../model/enhance-newsletters-page';
import { NewslettersPageGroups } from './NewslettersPageGroups';
import { NewslettersPageSignUpTray } from './NewslettersPageSignUpTray.island';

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
	// The selection is shared across the page, so start each story empty
	beforeEach: () => {
		clearSelection();
	},
});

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

/**
 * The reader has selected three newsletters: their cards show a tick and
 * the sign-up tray sticks to the bottom of the viewport. Selecting or
 * deselecting more cards updates the tray.
 */
export const WithSelectedNewsletters = meta.story({
	args: UKEdition.input.args,
	render: (args) => (
		<>
			<NewslettersPageGroups {...args} />
			<NewslettersPageSignUpTray />
		</>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const buttons = await canvas.findAllByRole('button', {
			name: /^Sign up to /,
		});
		for (const button of buttons.slice(0, 3)) {
			await userEvent.click(button);
		}
	},
});
