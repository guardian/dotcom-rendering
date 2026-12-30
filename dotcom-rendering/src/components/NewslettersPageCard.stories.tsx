import { css } from '@emotion/react';
import { from, space } from '@guardian/source/foundations';
import { allModes } from '../../.storybook/modes';
import preview from '../../.storybook/preview';
import { NewslettersPageCard } from './NewslettersPageCard';

const meta = preview.meta({
	component: NewslettersPageCard,
	title: 'Components/NewslettersPageCard',
	parameters: {
		chromatic: {
			modes: {
				'vertical mobile': allModes['vertical mobile'],
				'vertical tablet': allModes['vertical tablet'],
				'vertical desktop': allModes['vertical desktop'],
			},
		},
	},
});

/**
 * Mirrors the column width the page grid gives a single card. On mobile and
 * tablet cards fill their column (up to a maximum width); from desktop
 * featured cards are 460px (2-up) and regular cards 220px (4-up).
 */
const singleCard = (desktopWidth: 220 | 460) => [
	(Story: () => React.ReactNode) => (
		<div
			css={css`
				max-width: 460px;
				padding: ${space[2]}px;
				box-sizing: content-box;
				${from.desktop} {
					max-width: ${desktopWidth}px;
				}
			`}
		>
			<Story />
		</div>
	),
];
const saturdayEdition = {
	name: 'Saturday Edition',
	frequency: 'Weekly',
	description:
		"An exclusive roundup of the week's best Guardian journalism from the editor-in-chief, Katharine Viner, free to your inbox every Saturday.",
	illustrationSquare:
		'https://media.guim.co.uk/efd4be7a85fd7fb5118c712b7087c758bbf45e6b/0_0_1000_1000/500.jpg',
};

const breakingNews = {
	name: 'Breaking News US',
	frequency: 'Around 2-3 times a day',
	description: 'Get the most important news as it breaks.',
	illustrationSquare:
		'https://media.guim.co.uk/10b4e02333ee97ecf51d5e814fd324a88832fb17/1177_0_2998_3000/2998.jpg',
};

const longCopy = {
	name: 'The Europe and Middle East morning briefing newsletter',
	frequency: 'Every weekday, plus a special weekend edition',
	description:
		'Start your day with a concise, carefully curated selection of the most important stories from across the region, with analysis from our correspondents, the best of our opinion writing and a look ahead to what is coming up later today and over the rest of the week.',
	illustrationSquare: saturdayEdition.illustrationSquare,
};

export const Regular = meta.story({
	args: { ...saturdayEdition, variant: 'regular' },
	decorators: singleCard(220),
});

export const Featured = meta.story({
	args: { ...saturdayEdition, variant: 'featured' },
	decorators: singleCard(460),
});

export const LongCopy = meta.story({
	args: longCopy,
	decorators: singleCard(220),
});

/** The reader has selected the newsletter: the "+" becomes a filled tick. */
export const Selected = meta.story({
	args: { ...saturdayEdition, isSelected: true },
	decorators: singleCard(220),
});

export const SelectedFeatured = meta.story({
	args: { ...saturdayEdition, variant: 'featured', isSelected: true },
	decorators: singleCard(460),
});

/** Fallback shown when a newsletter has no square illustration. */
export const WithoutImage = meta.story({
	args: { ...saturdayEdition, illustrationSquare: undefined },
	decorators: singleCard(220),
});

/** A narrow container, to check text wraps without overlapping the image. */
export const Narrow = meta.story({
	args: longCopy,
	decorators: [
		(Story) => (
			<div css={{ maxWidth: 280 }}>
				<Story />
			</div>
		),
	],
});

const gridStyles = (desktopColumns: number) => css`
	display: grid;
	grid-template-columns: 1fr;
	/* A 12px gap between stacked mobile cards. */
	gap: ${space[3]}px;
	padding: ${space[2]}px;

	${from.tablet} {
		grid-template-columns: repeat(2, 1fr);
		gap: ${space[5]}px;
	}

	${from.desktop} {
		grid-template-columns: repeat(${desktopColumns}, 1fr);
		max-width: 940px;
	}
`;

const rowModes = {
	'vertical mobile': allModes['vertical mobile'],
	'vertical tablet': allModes['vertical tablet'],
	'vertical desktop': allModes['vertical desktop'],
	'vertical wide': allModes['vertical wide'],
};

/**
 * Featured cards, two per row from desktop as in the "Featured" block. Cards
 * with different copy lengths keep an equal height, with the sign-up button
 * anchored at the bottom right.
 */
export const FeaturedRow = meta.story({
	render: () => (
		<div css={gridStyles(2)}>
			<NewslettersPageCard {...saturdayEdition} variant="featured" />
			<NewslettersPageCard {...breakingNews} variant="featured" />
			<NewslettersPageCard {...longCopy} variant="featured" />
			<NewslettersPageCard
				{...breakingNews}
				illustrationSquare={undefined}
				variant="featured"
			/>
		</div>
	),
	parameters: { chromatic: { modes: rowModes } },
});

/**
 * Regular cards, four per row from desktop as in the topic sections. On
 * desktop the image sits above the text.
 */
export const RegularRow = meta.story({
	render: () => (
		<div css={gridStyles(4)}>
			<NewslettersPageCard {...saturdayEdition} />
			<NewslettersPageCard {...breakingNews} isSelected={true} />
			<NewslettersPageCard {...longCopy} />
			<NewslettersPageCard
				{...breakingNews}
				illustrationSquare={undefined}
			/>
		</div>
	),
	parameters: { chromatic: { modes: rowModes } },
});
