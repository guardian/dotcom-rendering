import { allModes } from '../../.storybook/modes';
import preview from '../../.storybook/preview';
import { NewslettersPageSignUpTrayConfirmation } from './NewslettersPageSignUpTrayConfirmation';

const meta = preview.meta({
	component: NewslettersPageSignUpTrayConfirmation,
	title: 'Components/NewslettersPageSignUpTrayConfirmation',
	parameters: {
		chromatic: {
			modes: {
				'vertical mobile': allModes['vertical mobile'],
				'vertical desktop': allModes['vertical desktop'],
				'vertical wide': allModes['vertical wide'],
			},
		},
	},
	args: {
		onClose: () => undefined,
	},
});

/** Figma: `Sign-up tray / Confirmation` */
export const Default = meta.story();
