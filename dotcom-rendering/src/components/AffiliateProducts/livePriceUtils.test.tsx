import { render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { exampleProduct } from '../../../fixtures/manual/productBlockElement';
import { ArticleDesign, ArticleDisplay, Pillar } from '../../lib/articleFormat';
import { formatPrice } from '../../lib/formatPrice';
import { shouldDisableFilterStrikethrough } from '../../lib/theFilter';
import type { Config } from '../../types/configContext';
import { ProductLinkButton } from '../Button/ProductLinkButton';
import { ConfigProvider } from '../ConfigContext';
import { HorizontalSummaryProductCard } from './HorizontalSummaryProductCard';
import {
	createAccessibleProductLabel,
	createStrikeThroughProductLabel,
	getProductCtaLivePrice,
	rewriteLabelWithLatestPrice,
	shouldPutOldPriceInStrikethrough,
} from './livePriceUtils';
import { ProductCarouselCard } from './ProductCarouselCard';

describe('createStrikeThroughProductLabel', () => {
	it('returns the label unchanged when there is no struck-through text', () => {
		const { container } = render(
			<>{createStrikeThroughProductLabel('£5 at Shop')}</>,
		);

		expect(container.textContent).toBe('£5 at Shop');
		expect(container.querySelector('s')).toBeNull();
	});

	it('renders the old price in an s element and preserves the rest', () => {
		const { container } = render(
			<>{createStrikeThroughProductLabel('~£10~ £5 at Shop')}</>,
		);

		expect(container.querySelector('s')).toHaveTextContent('£10');
		expect(container.textContent).toBe('£10 £5 at Shop');
	});
});

describe('createAccessibleProductLabel', () => {
	it('returns the label unchanged when there is no struck-through text', () => {
		expect(createAccessibleProductLabel('£5 at Shop')).toBe('£5 at Shop');
	});

	it('describes the old and new prices accessibly', () => {
		expect(createAccessibleProductLabel('~£10~ £5 at Shop')).toBe(
			'Was £10, now £5 at Shop',
		);
	});
});

describe('formatPrice', () => {
	it('formats decimal place to two places', () => {
		const price = 1.5;
		const result = formatPrice(price);
		expect(result).toEqual('1.50');
	});

	it('formats whole number to no decimal places', () => {
		const price = 15;
		const result = formatPrice(price);
		expect(result).toEqual('15');
	});

	it('formats numbers in the thousands with a comma', () => {
		const price = 1500.5;
		const result = formatPrice(price);
		expect(result).toEqual('1,500.50');
	});
});

describe('rewriteLabelWithLatestPrice', () => {
	const latestPrice = {
		currencySymbol: '£',
		price: '5',
	};

	it('strikes through the existing price and adds the formatted latest price', () => {
		expect(rewriteLabelWithLatestPrice(latestPrice, '£10 at Shop')).toBe(
			'~£10~ £5 at Shop',
		);
	});

	it('formats latest prices with decimal places', () => {
		expect(
			rewriteLabelWithLatestPrice(
				{ currencySymbol: '£', price: '5.5' },
				'£10.50 at Shop',
			),
		).toBe('~£10.50~ £5.50 at Shop');
	});

	it('formats latest prices with thousands separators', () => {
		expect(
			rewriteLabelWithLatestPrice(
				{ currencySymbol: '£', price: '1500.5' },
				'£2,000 at Shop',
			),
		).toBe('~£2,000~ £1,500.50 at Shop');
	});

	it('supports dollar prices', () => {
		expect(
			rewriteLabelWithLatestPrice(
				{ currencySymbol: '$', price: '5.5' },
				'$15 at Shop',
			),
		).toBe('~$15~ $5.50 at Shop');
	});

	it('returns the label unchanged when it has no supported price', () => {
		expect(rewriteLabelWithLatestPrice(latestPrice, 'Buy at Shop')).toBe(
			'Buy at Shop',
		);
	});

	it('returns the label unchanged when the currency symbols do not match', () => {
		expect(
			rewriteLabelWithLatestPrice(
				{ currencySymbol: '$', price: '5.5' },
				'£10 at Shop',
			),
		).toBe('£10 at Shop');
	});

	it('returns the label unchanged when the latest price is not numeric', () => {
		expect(
			rewriteLabelWithLatestPrice(
				{ currencySymbol: '£', price: 'not a price' },
				'£10 at Shop',
			),
		).toBe('£10 at Shop');
	});

	it('returns the label if it does not follow standard convention', () => {
		expect(
			rewriteLabelWithLatestPrice(
				latestPrice,
				'Now £100, originally £125 at Field Company (discount in cart)',
			),
		).toBe('Now £100, originally £125 at Field Company (discount in cart)');
	});

	it('returns the label if it does not follow standard convention, using quantities', () => {
		expect(
			rewriteLabelWithLatestPrice(
				latestPrice,
				'£5.50 for 300 at Sainsburys (£1.83/100g)',
			),
		).toBe('£5.50 for 300 at Sainsburys (£1.83/100g)');
	});
});

describe('shouldPutOldPriceInStrikethrough', () => {
	it('returns false for price increase', () => {
		const latestPrice = 45;
		const articlePrice = 40;
		const result = shouldPutOldPriceInStrikethrough(
			latestPrice,
			articlePrice,
		);
		expect(result).toBe(false);
	});

	it('returns false for a drop of 15% but less than £5', () => {
		const latestPrice = 4;
		const articlePrice = 5;
		const result = shouldPutOldPriceInStrikethrough(
			latestPrice,
			articlePrice,
		);
		expect(result).toBe(false);
	});

	it('returns false for a drop of more than £5 but less than 10%', () => {
		const latestPrice = 395;
		const articlePrice = 400;
		const result = shouldPutOldPriceInStrikethrough(
			latestPrice,
			articlePrice,
		);
		expect(result).toBe(false);
	});

	it('returns false for a drop of more than £5 but less than 10%', () => {
		const latestPrice = 395;
		const articlePrice = 400;
		const result = shouldPutOldPriceInStrikethrough(
			latestPrice,
			articlePrice,
		);
		expect(result).toBe(false);
	});

	it('checks a drop of exactly 10% (and greater than £5) with either setting', () => {
		const latestPrice = 90;
		const articlePrice = 100;
		expect(
			shouldPutOldPriceInStrikethrough(latestPrice, articlePrice, false),
		).toBe(true);
		expect(
			shouldPutOldPriceInStrikethrough(latestPrice, articlePrice, true),
		).toBe(false);
	});

	it('checks a drop of exactly 10% and £5 with either setting', () => {
		const latestPrice = 45;
		const articlePrice = 50;
		expect(
			shouldPutOldPriceInStrikethrough(latestPrice, articlePrice, false),
		).toBe(true);
		expect(
			shouldPutOldPriceInStrikethrough(latestPrice, articlePrice, true),
		).toBe(false);
	});

	it('checks a drop of more than 10% and £5 with either setting', () => {
		const latestPrice = 19.9;
		const articlePrice = 34.9;
		expect(
			shouldPutOldPriceInStrikethrough(latestPrice, articlePrice, false),
		).toBe(true);
		expect(
			shouldPutOldPriceInStrikethrough(latestPrice, articlePrice, true),
		).toBe(false);
	});
});

describe('getProductCtaLivePrice', () => {
	const cta = {
		url: 'https://example.com',
		text: '',
		retailer: 'Shop',
		price: '£10',
	};

	it('returns the article price when there is no latest price', () => {
		const { container } = render(<>{getProductCtaLivePrice(cta)}</>);
		expect(container.textContent).toBe('£10');
	});

	describe('regional live-price rendering', () => {
		const product = {
			productBlock: {
				...exampleProduct,
				productCtas: [
					{
						url: 'https://example.com',
						text: '',
						retailer: 'Shop',
						price: '£10',
						latestPrice: { currencySymbol: '£', price: '5' },
					},
				],
			},
			ctaIndex: 0,
		};
		const format = {
			design: ArticleDesign.Standard,
			display: ArticleDisplay.Standard,
			theme: Pillar.Lifestyle,
		};

		it.each([
			['UK', ['thefilter/series/the-filter'], false],
			['US', ['thefilter-us/series/thefilter-us'], true],
			['unknown', [], false],
		])('renders button and card prices for %s', (_region, ids, struck) => {
			const { container, getByRole } = render(
				<ConfigProvider
					value={{
						renderingTarget: 'Web',
						darkModeAvailable: false,
						assetOrigin: '/',
						editionId: 'UK',
						disableAffiliateStrikethrough:
							shouldDisableFilterStrikethrough(
								ids.map((id) => ({ id })),
								{
									affiliateStrikethroughUk: false,
									affiliateStrikethroughUs: true,
								},
							),
					}}
				>
					<ProductLinkButton
						label="£10 at Shop"
						url="https://example.com"
						latestPrice={{ currencySymbol: '£', price: '5' }}
					/>
					<HorizontalSummaryProductCard
						product={product}
						format={format}
					/>
					<ProductCarouselCard product={product} format={format} />
				</ConfigProvider>,
			);

			expect(
				getByRole('link', {
					name: struck
						? 'Was £10, now £5 at Shop (opens in a new tab)'
						: '£5 at Shop (opens in a new tab)',
				}),
			).toBeInTheDocument();
			expect(container.querySelectorAll('s')).toHaveLength(
				struck ? 3 : 0,
			);
		});

		it('keeps the US price consistent when hydrating server-rendered markup', () => {
			const config = {
				renderingTarget: 'Web',
				darkModeAvailable: false,
				assetOrigin: '/',
				editionId: 'UK',
				disableAffiliateStrikethrough: shouldDisableFilterStrikethrough(
					[{ id: 'thefilter-us/series/thefilter-us' }],
					{ affiliateStrikethroughUs: true },
				),
			} satisfies Config;
			const button = (
				<ConfigProvider value={config}>
					<ProductLinkButton
						label="£10 at Shop"
						url="https://example.com"
						latestPrice={{ currencySymbol: '£', price: '5' }}
					/>
				</ConfigProvider>
			);
			const container = document.createElement('div');
			container.innerHTML = renderToString(button);
			const onRecoverableError = jest.fn();

			expect(container.querySelector('s')).toHaveTextContent('£10');
			render(button, { container, hydrate: true, onRecoverableError });

			expect(container.querySelector('s')).toHaveTextContent('£10');
			expect(onRecoverableError).not.toHaveBeenCalled();
		});
	});

	it('uses the latest price for dollar prices', () => {
		const { container } = render(
			<>
				{getProductCtaLivePrice({
					...cta,
					price: '$10',
					latestPrice: { currencySymbol: '$', price: '11' },
				})}
			</>,
		);
		expect(container.textContent).toBe('$11');
	});

	it('strikes through the article price when showing the latest price', () => {
		const { container } = render(
			<>
				{getProductCtaLivePrice({
					...cta,
					price: '£1,299',
					latestPrice: { currencySymbol: '£', price: '1000' },
				})}
			</>,
		);
		expect(container.querySelector('s')).toHaveTextContent('£1,299');
		expect(container.textContent).toBe('£1,299 £1,000');
	});
});
