import { allModes } from '../../.storybook/modes';
import preview from '../../.storybook/preview';
import { NewslettersPageSignUpTrayForm } from './NewslettersPageSignUpTrayForm';

const meta = preview.meta({
	component: NewslettersPageSignUpTrayForm,
	title: 'Components/NewslettersPageSignUpTrayForm',
	parameters: {
		chromatic: {
			modes: {
				'vertical mobile': allModes['vertical mobile'],
				'vertical desktop': allModes['vertical desktop'],
			},
		},
	},
	args: {
		selectedNewsletters: [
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
		],
		email: '',
		status: 'NotSent' as const,
		marketingOptIn: true,
		isSignedIn: false,
		onEmailChange: () => undefined,
		onSubmit: (event) => event.preventDefault(),
		onCollapse: () => undefined,
		onMarketingOptInChange: () => undefined,
	},
});
/** Figma: `Sign-up tray / Form` */
export const Default = meta.story({
	parameters: {
		chromatic: {
			modes: {
				'vertical phablet': allModes['vertical phablet'],
				'vertical leftCol': allModes['vertical leftCol'],
				'vertical wide': allModes['vertical wide'],
			},
		},
	},
});
export const Loading = meta.story({
	args: { email: 'reader@example.com', status: 'Loading' },
});
export const Failed = meta.story({
	args: { email: 'reader@example.com', status: 'Failed' },
});
/** Readers in some countries are opted in without a toggle */
export const WithoutMarketingToggle = meta.story({
	render: (args) => (
		<NewslettersPageSignUpTrayForm {...args} marketingOptIn={undefined} />
	),
});
