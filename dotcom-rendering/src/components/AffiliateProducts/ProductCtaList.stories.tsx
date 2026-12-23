import { centreColumnDecorator } from '../../../.storybook/decorators/gridDecorators';
import preview from '../../../.storybook/preview';
import {
	exampleLivePricingProduct,
	exampleSummaryProducts,
} from '../../../fixtures/manual/productBlockElement';
import { ArticleDesign, ArticleDisplay, Pillar } from '../../lib/articleFormat';
import { ProductCtaList } from './ProductCtaList';

const meta = preview.meta({
	component: ProductCtaList,
	title: 'Components/Affiliate Products/Product Cta List',
	args: {
		products: exampleSummaryProducts,
		format: {
			design: ArticleDesign.Review,
			display: ArticleDisplay.Standard,
			theme: Pillar.Lifestyle,
		},
		title: 'At a glance',
	},
	decorators: [centreColumnDecorator],
});

export const Default = meta.story();
export const WithLivePrice = meta.story({
	args: {
		...meta.input.args,
		products: [
			...meta.input.args.products,
			{ productBlock: exampleLivePricingProduct, ctaIndex: 0 },
		],
	},
	parameters: {
		config: { disableAffiliateStrikethrough: true },
	},
});

export const WithLivePriceAndStrikethrough = meta.story({
	args: {
		...meta.input.args,
		products: [
			...meta.input.args.products,
			{ productBlock: exampleLivePricingProduct, ctaIndex: 0 },
		],
	},
	parameters: {
		config: { disableAffiliateStrikethrough: false },
	},
});
