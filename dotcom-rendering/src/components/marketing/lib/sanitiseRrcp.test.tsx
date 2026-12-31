import { render, screen as view } from '@testing-library/react';
import { NewsletterSignupCard } from '../../NewsletterSignupCard';
import { GutterAsk } from '../gutters/GutterAsk';
import { SupporterRevenue } from '../inline1/SupporterRevenue';
import { supportProps } from '../inline1/utils/storybook';
import { ThreeTierChoiceCards } from '../shared/ThreeTierChoiceCards';
import { replaceArticleCount } from './replaceArticleCount';

const copy = [
	'<strong onclick="alert(1)">Support</strong> <em>us</em> <s>£10</s>',
	'<a href="https://example.com" style="color:red" target="_blank">Join</a>',
	'<img src="x" onerror="alert(1)"><script>alert(1)</script>',
	'<a href="jav&#x61;script:alert(1)">Unsafe</a>',
	'<a href="http://example.com">HTTP</a><a href="//example.com">Relative</a>',
	'<a href="/path">Path</a><u>Text</u>',
].join('');

const safeCopy =
	'<strong>Support</strong> <em>us</em> <s>£10</s>' +
	'<a href="https://example.com">Join</a>' +
	'<a>Unsafe</a><a>HTTP</a><a>Relative</a><a>Path</a>Text';

const renderedCopy = () =>
	view
		.getAllByText('Support')
		.map((element) => element.parentElement?.innerHTML);

describe('RRCP rich text', () => {
	it('sanitises both sides of the article count opt-out button', () => {
		render(
			<>
				{replaceArticleCount(
					`${copy}%%ARTICLE_COUNT%% articles${copy}`,
					12,
					'epic',
				)}
			</>,
		);
		expect(view.getByRole('button').textContent).toBe('12 articles');
		expect(renderedCopy()).toEqual([safeCopy, safeCopy]);
	});

	it('sanitises the substituted count without an opt-out button', () => {
		render(
			<>
				{replaceArticleCount(
					`${copy} %%ARTICLE_COUNT%% articles`,
					12,
					'epic',
					undefined,
					false,
				)}
			</>,
		);
		expect(renderedCopy()).toEqual([`${safeCopy} 12 articles`]);
	});

	it('sanitises banner copy without a count', () => {
		render(<>{replaceArticleCount(copy, 0, 'banner')}</>);
		expect(renderedCopy()).toEqual([safeCopy]);
	});

	it('sanitises every gutter paragraph', () => {
		render(
			<GutterAsk
				variant={{
					image: {
						mainUrl: 'https://example.com/image',
						altText: 'Image',
					},
					bodyCopy: [copy, copy],
				}}
				enrichedUrl="https://example.com"
				onCtaClick={jest.fn()}
			/>,
		);
		expect(renderedCopy()).toEqual([safeCopy, safeCopy]);
	});

	it('sanitises both copies of the choice label, benefits label and benefit', () => {
		render(
			<ThreeTierChoiceCards
				id="epic"
				setSelectedChoiceCard={jest.fn()}
				choices={[
					{
						product: { supportTier: 'OneOff' },
						isDefault: false,
						label: copy,
						benefitsLabel: copy,
						benefits: [{ copy }],
					},
				]}
			/>,
		);
		expect(renderedCopy()).toEqual([
			safeCopy,
			safeCopy,
			safeCopy,
			safeCopy,
		]);
	});

	it('sanitises the support heading and body', () => {
		const { variant } = supportProps;
		render(
			<SupporterRevenue
				{...supportProps}
				variant={{
					...variant,
					message: { ...variant.message, heading: copy, body: copy },
				}}
			/>,
		);
		expect(renderedCopy()).toEqual([safeCopy, safeCopy]);
	});

	it('sanitises the newsletter heading and description', () => {
		render(
			<NewsletterSignupCard
				name="Weekly"
				heading={copy}
				description={copy}
				frequency="Weekly"
			/>,
		);
		expect(renderedCopy()).toEqual([safeCopy, safeCopy]);
	});
});
