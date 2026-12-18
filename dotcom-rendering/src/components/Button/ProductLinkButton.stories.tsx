import { breakpoints } from '@guardian/source/foundations';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { ProductLinkButton } from './ProductLinkButton';

const meta = {
	component: ProductLinkButton,
	title: 'Components/ProductLinkButton',
	parameters: {
		layout: 'padded',
		chromatic: {
			viewports: [
				breakpoints.mobile,
				breakpoints.leftCol,
				breakpoints.wide,
			],
		},
	},

	args: {
		label: '£6.50 for 350g at Ollie’s Kimchi',
		url: 'https://ollieskimchi.co.uk/shop/ols/products/ollies-kimchi',
		priority: 'primary',
	},
} satisfies Meta<typeof ProductLinkButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const WithLongLabel = {
	args: {
		label: '£10.99 for a 5 x 5 x 50cm sheet at Amazon',
	},
} satisfies Story;

export const WithStruckThroughLabel = {
	args: {
		label: '~£10~ £5 at Amazon',
	},
} satisfies Story;

export const WithLivePrice = {
	args: {
		label: '£10 at Amazon',
		latestPrice: { currencySymbol: '£', price: '5' },
	},
	parameters: {
		config: { disableAffiliateStrikethrough: true },
	},
} satisfies Story;

export const WithLivePriceAndStrikethrough = {
	args: {
		label: '£10 at Amazon',
		latestPrice: { currencySymbol: '£', price: '5' },
	},
	parameters: {
		config: { disableAffiliateStrikethrough: false },
	},
} satisfies Story;
