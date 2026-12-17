import { isObject } from '@guardian/libs';
import { breakpoints } from '@guardian/source/foundations';
import type { Decorator, StoryObj } from '@storybook/react-webpack5';
import { useEffect } from 'react';
import { colourSchemeDecorator } from '../../.storybook/decorators/themeDecorator';
import { AffiliateProductShowcase as AffiliateProductShowcaseFixture } from '../../fixtures/generated/fe-articles/AffiliateProductShowcase';
import { AffiliateProductStandard as AffiliateProductStandardFixture } from '../../fixtures/generated/fe-articles/AffiliateProductStandard';
import { Analysis as AnalysisStandardNewsFixture } from '../../fixtures/generated/fe-articles/Analysis';
import { Comment as CommentStandardOpinionFixture } from '../../fixtures/generated/fe-articles/Comment';
import { Feature as FeatureStandardCultureFixture } from '../../fixtures/generated/fe-articles/Feature';
import { Labs as PhotoEssayImmersiveLabsFixture } from '../../fixtures/generated/fe-articles/Labs';
import { LabsImmersiveFakeSpielberg as LabsImmersiveFakeSpielbergFixture } from '../../fixtures/generated/fe-articles/LabsImmersiveFakeSpielberg';
import { LabsImmersiveGlobalX as LabsImmersiveGlobalXFixture } from '../../fixtures/generated/fe-articles/LabsImmersiveGlobalX';
import { LabsImmersiveParrtjima as LabsImmersiveParrtjimaFixture } from '../../fixtures/generated/fe-articles/LabsImmersiveParrtjima';
import { LabsImmersiveVictorianWater as LabsImmersiveVictorianWaterFixture } from '../../fixtures/generated/fe-articles/LabsImmersiveVictorianWater';
import { Live as LiveBlogStandardNewsFixture } from '../../fixtures/generated/fe-articles/Live';
import { LiveBlogSingleContributor as LiveBlogSingleContributorFixture } from '../../fixtures/generated/fe-articles/LiveBlogSingleContributor';
import { NewsletterSignup as NewsletterSignupStandardSportFixture } from '../../fixtures/generated/fe-articles/NewsletterSignup';
import { PictureWithAvatarAndStandfirst } from '../../fixtures/generated/fe-articles/PictureWithAvatarAndStandfirst';
import { PictureWithAvatarNoStandfirst } from '../../fixtures/generated/fe-articles/PictureWithAvatarNoStandfirst';
import { PictureWithStandfirstNoAvatar } from '../../fixtures/generated/fe-articles/PictureWithStandfirstNoAvatar';
import { Recipe as RecipeStandardLifestyleFixture } from '../../fixtures/generated/fe-articles/Recipe';
import { Standard as StandardStandardNewsFixture } from '../../fixtures/generated/fe-articles/Standard';
import { Video as VideoStandardNewsFixture } from '../../fixtures/generated/fe-articles/Video';
import { exampleAtAGlanceProductArray } from '../../fixtures/manual/productBlockElement';
import { embedIframe } from '../client/embedIframe';
import {
	ArticleDesign,
	ArticleDisplay,
	type ArticleFormat,
	ArticleSpecial,
	Pillar,
} from '../lib/articleFormat';
import { getCurrentPillar } from '../lib/layoutHelpers';
import { extractNAV } from '../model/extract-nav';
import { type Article, enhanceArticleType } from '../types/article';
import type {
	ImageBlockElement,
	MediaAtomBlockElement,
	ProductSummaryBlockElement,
} from '../types/content';
import { DecideLayout, type Props as DecideLayoutProps } from './DecideLayout';

export type HydratedLayoutDecoratorArgs = {
	colourScheme?: 'light' | 'dark';
};

/**
 * HydratedLayout is used here to simulated the hydration that happens after we init react on
 * the client. We need a separate component so that we can make use of useEffect to ensure
 * the hydrate step only runs once the dom has been rendered.
 *
 * It also sets up `format` and `renderingTarget`, populates the palette colours for the layout
 * stories, and adds the `NAV` for web.
 */
const HydratedLayout: Decorator<
	DecideLayoutProps & HydratedLayoutDecoratorArgs
> = (Story, context) => {
	const { article } = context.args;
	const format: ArticleFormat = {
		design: article.design,
		display: article.display,
		theme: article.theme,
	};
	const colourScheme = context.args.colourScheme ?? 'light';
	const paletteDecorator = colourSchemeDecorator(
		colourScheme,
	)<DecideLayoutProps>([format]);
	const args: DecideLayoutProps =
		isObject(context.parameters.config) &&
		context.parameters.config.renderingTarget === 'Apps'
			? {
					...context.args,
					renderingTarget: 'Apps',
				}
			: {
					...context.args,
					renderingTarget: 'Web',
					NAV: {
						...extractNAV(article.frontendData.nav),
						selectedPillar: getCurrentPillar(article.frontendData),
					},
				};

	useEffect(() => {
		embedIframe().catch((e) =>
			console.error(`HydratedLayout embedIframe - error: ${String(e)}`),
		);
	}, [article]);

	return paletteDecorator(Story, {
		...context,
		args,
	});
};

export default {
	title: 'Layouts/DecideLayout',
	component: DecideLayout,
	parameters: {
		chromatic: {
			diffThreshold: 0.2,
			pauseAnimationAtEnd: true,
			delay: 1200, // ensure that OnwardsUpper shows relevant data
		},
	},
	decorators: [HydratedLayout],
};

type Story = StoryObj<DecideLayoutProps & HydratedLayoutDecoratorArgs>;

const appsParameters = {
	config: {
		renderingTarget: 'Apps',
		darkModeAvailable: true,
	},
	chromatic: {
		viewports: [breakpoints.mobile, breakpoints.tablet],
	},
};

const webParameters = {
	config: {
		renderingTarget: 'Web',
		darkModeAvailable: false,
	},
};

const webDarkParameters = {
	config: {
		renderingTarget: 'Web',
		darkModeAvailable: true,
	},
};

export const WebStandardStandardNewsLight = {
	args: {
		article: enhanceArticleType(StandardStandardNewsFixture, 'Web'),
	},
	parameters: webParameters,
} satisfies Story;

export const AppsStandardStandardNewsLight = {
	args: {
		article: enhanceArticleType(StandardStandardNewsFixture, 'Apps'),
		colourScheme: 'light',
	},
	parameters: appsParameters,
} satisfies Story;

export const AppsStandardStandardNewsDark: Story = {
	args: {
		article: AppsStandardStandardNewsLight.args.article,
		colourScheme: 'dark',
	},
	parameters: appsParameters,
};

const standardImmersiveNewsAppsFixture: Article = {
	...AppsStandardStandardNewsLight.args.article,
	display: ArticleDisplay.Immersive,
};

const immersiveLandscapeFixture = {
	...StandardStandardNewsFixture,
	mainMediaElements: StandardStandardNewsFixture.mainMediaElements.map(
		(element) =>
			element._type ===
			'model.dotcomrendering.pageElements.ImageBlockElement'
				? {
						...element,
						media: {
							...element.media,
							allImages: element.media.allImages.map((image) => ({
								...image,
								fields: { ...image.fields, aspectRatio: '5:3' },
							})),
						},
					}
				: element,
	),
	config: {
		...StandardStandardNewsFixture.config,
	},
};

export const WebStandardImmersiveNewsLight: Story = {
	args: {
		article: {
			...enhanceArticleType(immersiveLandscapeFixture, 'Web'),
			display: ArticleDisplay.Immersive,
		},
		colourScheme: 'light',
	},
	parameters: {
		...webParameters,
		chromatic: {
			viewports: [
				breakpoints.mobile,
				breakpoints.mobileMedium,
				breakpoints.mobileLandscape,
				breakpoints.phablet,
				breakpoints.tablet,
				breakpoints.desktop,
				breakpoints.leftCol,
				breakpoints.wide,
			],
		},
	},
};

const fiveByFourMainMedia = AffiliateProductShowcaseFixture.blocks
	.flatMap((block) => block.elements)
	.find(
		(element): element is ImageBlockElement =>
			element._type ===
				'model.dotcomrendering.pageElements.ImageBlockElement' &&
			element.media.allImages[0]?.fields.aspectRatio === '5:4',
	);

if (fiveByFourMainMedia == null) {
	throw new Error('The affiliate showcase fixture must contain a 5:4 image');
}

export const WebStandardImmersiveNewsFiveByFour: Story = {
	args: {
		article: {
			...enhanceArticleType(
				{
					...immersiveLandscapeFixture,
					mainMediaElements: [fiveByFourMainMedia],
				},
				'Web',
			),
			display: ArticleDisplay.Immersive,
		},
		colourScheme: 'light',
	},
	parameters: WebStandardImmersiveNewsLight.parameters,
};

const recentImmersiveNewsFixture = {
	...immersiveLandscapeFixture,
	tags: immersiveLandscapeFixture.tags.filter(
		(tag) =>
			tag.type !== 'Series' &&
			tag.type !== 'Blog' &&
			!(tag.type === 'Publication' && tag.title === 'The Observer'),
	),
	webPublicationDate: '2021-12-31T10:00:00.000Z',
	webPublicationDateDeprecated: '2021-12-31T10:00:00.000Z',
	webPublicationDateDisplay: 'Fri 31 Dec 2021 10.00 GMT',
	webPublicationSecondaryDateDisplay: '',
};

export const WebRecentImmersiveNewsWithoutSeriesFiveByThree: Story = {
	name: 'Web Recent Immersive News Without Series (5:3)',
	args: {
		article: {
			...enhanceArticleType(recentImmersiveNewsFixture, 'Web'),
			display: ArticleDisplay.Immersive,
		},
		colourScheme: 'light',
	},
	parameters: WebStandardImmersiveNewsLight.parameters,
};

export const WebRecentImmersiveNewsWithoutSeries: Story = {
	name: 'Web Recent Immersive News Without Series (5:4)',
	args: {
		article: {
			...enhanceArticleType(
				{
					...recentImmersiveNewsFixture,
					mainMediaElements: [fiveByFourMainMedia],
				},
				'Web',
			),
			display: ArticleDisplay.Immersive,
		},
		colourScheme: 'light',
	},
	parameters: WebStandardImmersiveNewsLight.parameters,
};

const titleOnlyCinemagraphMainMedia = {
	_type: 'model.dotcomrendering.pageElements.MediaAtomBlockElement',
	elementId: 'mock-cinemagraph-element',
	id: 'mock-cinemagraph-atom',
	assets: [
		{
			url: 'https://uploads.guim.co.uk/2025%2F06%2F20%2Ftesting+only%2C+please+ignore--3cb22b60-2c3f-48d6-8bce-38c956907cce-3.mp4',
			mimeType: 'video/mp4',
			dimensions: {
				width: 500,
				height: 400,
			},
			aspectRatio: '5:4',
			hasAudio: false,
		},
	],
	posterImage: [
		{
			url: 'https://media.guim.co.uk/6537e163c9164d25ec6102641f6a04fa5ba76560/0_210_5472_3283/master/5472.jpg',
			width: 5472,
		},
	],
	title: 'Illustration: Example Studio',
	duration: 30,
	videoPlayerFormat: 'Cinemagraph',
} satisfies MediaAtomBlockElement;

const immersiveTitleOnlyCinemagraphFixture = {
	...recentImmersiveNewsFixture,
	headline: 'An immersive feature with a title-only cinemagraph caption',
	webTitle: 'An immersive feature with a title-only cinemagraph caption',
	byline: 'Alex Example',
	author: {
		byline: 'Alex Example',
	},
	tags: recentImmersiveNewsFixture.tags.filter(
		(tag) => tag.type !== 'Contributor',
	),
	mainMediaElements: [titleOnlyCinemagraphMainMedia],
};

export const WebRecentImmersiveNewsTitleOnlyCinemagraph: Story = {
	name: 'Web Recent Immersive News With Title-Only Cinemagraph',
	args: {
		article: {
			...enhanceArticleType(immersiveTitleOnlyCinemagraphFixture, 'Web'),
			display: ArticleDisplay.Immersive,
		},
		colourScheme: 'light',
	},
	parameters: WebStandardImmersiveNewsLight.parameters,
};

const weekendEssayArticle: Article = {
	...WebStandardStandardNewsLight.args.article,
	design: ArticleDesign.WeekendEssay,
	display: ArticleDisplay.Standard,
};

export const WebWeekendEssayWithSeriesAndSection: Story = {
	args: {
		article: weekendEssayArticle,
	},
	parameters: {
		...webParameters,
		chromatic: {
			viewports: [
				breakpoints.mobile,
				breakpoints.tablet,
				breakpoints.desktop,
			],
		},
	},
};

export const AppsStandardImmersiveNewsLight: Story = {
	args: {
		article: standardImmersiveNewsAppsFixture,
		colourScheme: 'light',
	},
	parameters: appsParameters,
};

export const AppsStandardImmersiveNewsDark: Story = {
	args: {
		article: standardImmersiveNewsAppsFixture,
		colourScheme: 'dark',
	},
	parameters: appsParameters,
};

const standardShowcaseNewsAppsFixture: Article = {
	...AppsStandardStandardNewsLight.args.article,
	display: ArticleDisplay.Showcase,
};

export const WebStandardShowcaseNewsLight: Story = {
	args: {
		article: {
			...WebStandardStandardNewsLight.args.article,
			display: ArticleDisplay.Showcase,
		},
		colourScheme: 'light',
	},
	parameters: webParameters,
};

export const AppsStandardShowcaseNewsLight: Story = {
	args: {
		article: standardShowcaseNewsAppsFixture,
		colourScheme: 'light',
	},
	parameters: appsParameters,
};

export const AppsStandardShowcaseNewsDark: Story = {
	args: {
		article: standardShowcaseNewsAppsFixture,
		colourScheme: 'dark',
	},
	parameters: appsParameters,
};

export const WebNewsletterSignupStandardSportLight: Story = {
	args: {
		article: enhanceArticleType(
			NewsletterSignupStandardSportFixture,
			'Web',
		),
	},
	parameters: webParameters,
};

export const WebPictureWithAvatarNoStandfirstLight: Story = {
	args: {
		article: enhanceArticleType(PictureWithAvatarNoStandfirst, 'Web'),
	},
	parameters: webParameters,
};

export const WebPictureWithAvatarAndStandfirstLight: Story = {
	args: {
		article: enhanceArticleType(PictureWithAvatarAndStandfirst, 'Web'),
	},
	parameters: webParameters,
};

export const WebPictureWithStandfirstNoAvatarLight: Story = {
	args: {
		article: enhanceArticleType(PictureWithStandfirstNoAvatar, 'Web'),
	},
	parameters: webParameters,
};

export const WebStandardLifestyleReviewLight: Story = {
	args: {
		article: {
			frontendData: {
				...WebStandardStandardNewsLight.args.article.frontendData,
				starRating: 4,
			},
			display: WebStandardStandardNewsLight.args.article.display,
			theme: Pillar.Lifestyle,
			design: ArticleDesign.Review,
			storyPackage: undefined,
		},
	},
	parameters: webParameters,
};

export const WebStandardNewsInterviewLight: Story = {
	args: {
		article: {
			...WebStandardStandardNewsLight.args.article,
			design: ArticleDesign.Interview,
		},
	},
	parameters: webParameters,
};

export const AppsPictureWithAvatarNoStandfirstLight = {
	args: {
		article: enhanceArticleType(PictureWithAvatarNoStandfirst, 'Apps'),
		colourScheme: 'light',
	},
	parameters: appsParameters,
} satisfies Story;

export const AppsPictureWithAvatarNoStandfirstDark: Story = {
	args: {
		article: AppsPictureWithAvatarNoStandfirstLight.args.article,
		colourScheme: 'dark',
	},
	parameters: appsParameters,
};

export const AppsPictureWithAvatarAndStandfirstLight = {
	args: {
		article: enhanceArticleType(PictureWithAvatarAndStandfirst, 'Apps'),
		colourScheme: 'light',
	},
	parameters: appsParameters,
} satisfies Story;

export const AppsPictureWithAvatarAndStandfirstDark: Story = {
	args: {
		article: AppsPictureWithAvatarAndStandfirstLight.args.article,
		colourScheme: 'dark',
	},
	parameters: appsParameters,
};

export const AppsPictureWithStandfirstNoAvatarLight = {
	args: {
		article: enhanceArticleType(PictureWithStandfirstNoAvatar, 'Apps'),
		colourScheme: 'light',
	},
	parameters: appsParameters,
} satisfies Story;

export const AppsPictureWithStandfirstNoAvatarDark: Story = {
	args: {
		article: AppsPictureWithStandfirstNoAvatarLight.args.article,
		colourScheme: 'dark',
	},
	parameters: appsParameters,
};

/**
 * Snapshots using this fixture are skipped because its iframe content causes
 * intermittent layout shifts.
 */
const photoEssayImmersiveLabsArticle = enhanceArticleType(
	PhotoEssayImmersiveLabsFixture,
	'Web',
);

const portraitMainMedia = PhotoEssayImmersiveLabsFixture.blocks
	.flatMap((block) => block.elements)
	.find(
		(element): element is ImageBlockElement =>
			element._type ===
				'model.dotcomrendering.pageElements.ImageBlockElement' &&
			element.media.allImages[0]?.fields.aspectRatio === '4:5',
	);

if (portraitMainMedia == null) {
	throw new Error('The Labs fixture must contain a portrait image');
}

export const WebRecentImmersiveNewsWithoutSeriesFourByFive: Story = {
	name: 'Web Recent Immersive News Without Series (4:5)',
	args: {
		article: {
			...enhanceArticleType(
				{
					...recentImmersiveNewsFixture,
					mainMediaElements: [portraitMainMedia],
				},
				'Web',
			),
			display: ArticleDisplay.Immersive,
		},
		colourScheme: 'light',
	},
	parameters: WebStandardImmersiveNewsLight.parameters,
};

const photoEssayImmersiveLabsPortraitArticle = enhanceArticleType(
	{
		...PhotoEssayImmersiveLabsFixture,
		mainMediaElements: [portraitMainMedia],
	},
	'Web',
);

const labsImmersiveArticle = ({
	orientation,
	design,
}: {
	orientation: 'portrait' | 'landscape';
	design: ArticleDesign.PhotoEssay | ArticleDesign.Feature;
}): Article => {
	const base =
		orientation === 'portrait'
			? photoEssayImmersiveLabsPortraitArticle
			: photoEssayImmersiveLabsArticle;
	return { ...base, design };
};

const immersiveLabsParameters = {
	...webParameters,
	chromatic: { disableSnapshot: true },
};

/** Snapshot real Labs immersive articles at mobile in addition to the default width, to catch small-breakpoint-only regressions */
const immersiveLabsMobileParameters = {
	...immersiveLabsParameters,
	chromatic: { viewports: [breakpoints.mobile, breakpoints.wide] },
};

const fakeSpielbergMainMedia =
	LabsImmersiveFakeSpielbergFixture.mainMediaElements[0];

if (
	fakeSpielbergMainMedia?._type !==
	'model.dotcomrendering.pageElements.EmbedBlockElement'
) {
	throw new Error(
		'The Fake Spielberg fixture must contain a main media embed',
	);
}

const stableFakeSpielbergFixture = {
	...LabsImmersiveFakeSpielbergFixture,
	mainMediaElements: [
		{
			...fakeSpielbergMainMedia,
			html: `<style>html, body { margin: 0; height: 100%; } img { display: block; width: 100%; height: 75%; object-fit: cover; } @media (min-width: 600px) { img { height: 100%; } }</style><img src="https://uploads.guim.co.uk/2026/06/29/audible-2-poster.jpg" alt="">`,
		},
	],
};

export const WebPhotoEssayImmersiveLabsLight: Story = {
	args: {
		article: labsImmersiveArticle({
			orientation: 'landscape',
			design: ArticleDesign.PhotoEssay,
		}),
	},
	parameters: immersiveLabsParameters,
};

export const WebPhotoEssayImmersiveLabsDark: Story = {
	args: {
		article: WebPhotoEssayImmersiveLabsLight.args?.article,
		colourScheme: 'dark',
	},
	parameters: {
		...immersiveLabsParameters,
		...webDarkParameters,
	},
};

export const WebPhotoEssayImmersiveLabsPortraitLight: Story = {
	args: {
		article: labsImmersiveArticle({
			orientation: 'portrait',
			design: ArticleDesign.PhotoEssay,
		}),
	},
	parameters: immersiveLabsParameters,
};

export const WebPhotoEssayImmersiveLabsPortraitDark: Story = {
	args: {
		article: WebPhotoEssayImmersiveLabsPortraitLight.args?.article,
		colourScheme: 'dark',
	},
	parameters: {
		...immersiveLabsParameters,
		...webDarkParameters,
	},
};

export const WebFeatureImmersiveLabsLandscapeLight: Story = {
	args: {
		article: labsImmersiveArticle({
			orientation: 'landscape',
			design: ArticleDesign.Feature,
		}),
	},
	parameters: immersiveLabsParameters,
};

export const WebFeatureImmersiveLabsLandscapeDark: Story = {
	args: {
		article: WebFeatureImmersiveLabsLandscapeLight.args?.article,
		colourScheme: 'dark',
	},
	parameters: {
		...immersiveLabsParameters,
		...webDarkParameters,
	},
};

export const WebFeatureImmersiveLabsPortraitLight: Story = {
	args: {
		article: labsImmersiveArticle({
			orientation: 'portrait',
			design: ArticleDesign.Feature,
		}),
	},
	parameters: immersiveLabsParameters,
};

export const WebFeatureImmersiveLabsPortraitDark: Story = {
	args: {
		article: WebFeatureImmersiveLabsPortraitLight.args?.article,
		colourScheme: 'dark',
	},
	parameters: {
		...immersiveLabsParameters,
		...webDarkParameters,
	},
};

/**
 * Real Labs immersive articles tests.
 */
export const WebImmersiveLabsRealParrtjima: Story = {
	args: {
		article: enhanceArticleType(LabsImmersiveParrtjimaFixture, 'Web'),
	},
	parameters: immersiveLabsMobileParameters,
};

export const WebImmersiveLabsRealVictorianWater: Story = {
	args: {
		article: enhanceArticleType(LabsImmersiveVictorianWaterFixture, 'Web'),
	},
	parameters: immersiveLabsMobileParameters,
};

export const WebImmersiveLabsRealGlobalX: Story = {
	args: {
		article: enhanceArticleType(LabsImmersiveGlobalXFixture, 'Web'),
	},
	parameters: immersiveLabsMobileParameters,
};

export const WebImmersiveLabsRealFakeSpielberg: Story = {
	args: {
		article: enhanceArticleType(stableFakeSpielbergFixture, 'Web'),
	},
	parameters: immersiveLabsMobileParameters,
};

const standardStandardLabsWebFixture: Article = {
	...WebStandardStandardNewsLight.args.article,
	theme: ArticleSpecial.Labs,
};

const standardStandardLabsAppsFixture: Article = {
	...AppsStandardStandardNewsLight.args.article,
	theme: ArticleSpecial.Labs,
};

export const WebStandardStandardLabsLight: Story = {
	args: {
		article: standardStandardLabsWebFixture,
	},
	parameters: webParameters,
};

export const AppsStandardStandardLabsLight: Story = {
	args: {
		article: standardStandardLabsAppsFixture,
		colourScheme: 'light',
	},
	parameters: appsParameters,
};

export const AppsStandardStandardLabsDark: Story = {
	args: {
		article: standardStandardLabsAppsFixture,
		colourScheme: 'dark',
	},
	parameters: appsParameters,
};

const featureStandardCultureWebFixture: Article = enhanceArticleType(
	FeatureStandardCultureFixture,
	'Web',
);

export const WebFeatureStandardLabsLight: Story = {
	args: {
		article: {
			...featureStandardCultureWebFixture,
			theme: ArticleSpecial.Labs,
		},
	},
	parameters: webParameters,
};

const recipeStandardLifestyleWebFixture: Article = enhanceArticleType(
	RecipeStandardLifestyleFixture,
	'Web',
);

export const WebRecipeStandardLabsLight: Story = {
	args: {
		article: {
			...recipeStandardLifestyleWebFixture,
			theme: ArticleSpecial.Labs,
		},
	},
	parameters: webParameters,
};

export const AppsRecipeStandardLifestyleLight = {
	args: {
		article: enhanceArticleType(RecipeStandardLifestyleFixture, 'Apps'),
		colourScheme: 'light',
	},
	parameters: appsParameters,
} satisfies Story;

export const AppsRecipeStandardLifestyleDark: Story = {
	args: {
		article: AppsRecipeStandardLifestyleLight.args.article,
		colourScheme: 'dark',
	},
	parameters: appsParameters,
};

export const WebLiveBlogStandardNewsLight = {
	args: {
		article: enhanceArticleType(LiveBlogStandardNewsFixture, 'Web'),
	},
	parameters: webParameters,
} satisfies Story;

export const WebLiveBlogStandardLabsLight: Story = {
	args: {
		article: {
			...WebLiveBlogStandardNewsLight.args.article,
			theme: ArticleSpecial.Labs,
		},
	},
	parameters: webParameters,
};

export const AffiliateProductStandardLight: Story = {
	args: {
		article: enhanceArticleType(AffiliateProductStandardFixture, 'Web'),
	},
	parameters: webParameters,
};

export const AffiliateProductShowcaseLight: Story = {
	args: {
		article: enhanceArticleType(AffiliateProductShowcaseFixture, 'Web'),
	},
	parameters: webParameters,
};

/**
 * The generated affiliate fixtures predate product elements, so we graft a
 * product summary and its products onto one to exercise the product popout on
 * a whole page: the model derives the popout list from these blocks. The
 * fixture's pageId is already a Filter one, which is what gates the popout.
 */
const popoutSummaryElement: ProductSummaryBlockElement = {
	_type: 'model.dotcomrendering.pageElements.ProductSummaryBlockElement',
	title: 'At a glance',
	displayType: 'StackedCard',
	products: exampleAtAGlanceProductArray.map((product) => ({
		productId: product.id,
		ctaIndex: 0,
	})),
};

const affiliateProductFixtureWithPopout = {
	...AffiliateProductStandardFixture,
	blocks: AffiliateProductStandardFixture.blocks.map((block, index) =>
		index === 0
			? {
					...block,
					elements: [
						popoutSummaryElement,
						...exampleAtAGlanceProductArray,
						...block.elements,
					],
				}
			: block,
	),
};

export const AffiliateProductWithPopoutLight: Story = {
	args: {
		article: enhanceArticleType(affiliateProductFixtureWithPopout, 'Web'),
	},
	parameters: webParameters,
};

export const AppsLiveBlogStandardNewsLight = {
	args: {
		article: enhanceArticleType(LiveBlogStandardNewsFixture, 'Apps'),
		colourScheme: 'light',
	},
	parameters: appsParameters,
} satisfies Story;

export const AppsLiveBlogStandardNewsDark: Story = {
	args: {
		article: AppsLiveBlogStandardNewsLight.args.article,
		colourScheme: 'dark',
	},
	parameters: appsParameters,
};

const liveBlogStandardSportAppsFixture: Article = {
	...AppsLiveBlogStandardNewsLight.args.article,
	theme: Pillar.Sport,
};

export const AppsLiveBlogStandardSportLight: Story = {
	args: {
		article: liveBlogStandardSportAppsFixture,
		colourScheme: 'light',
	},
	parameters: appsParameters,
};

export const AppsLiveBlogStandardSportDark: Story = {
	args: {
		article: liveBlogStandardSportAppsFixture,
		colourScheme: 'dark',
	},
	parameters: appsParameters,
};

const liveBlogStandardSpecialReportAppsFixture: Article = {
	...AppsLiveBlogStandardNewsLight.args.article,
	theme: ArticleSpecial.SpecialReport,
};

export const AppsLiveBlogStandardSpecialReportLight: Story = {
	args: {
		article: liveBlogStandardSpecialReportAppsFixture,
		colourScheme: 'light',
	},
	parameters: appsParameters,
};

export const AppsLiveBlogStandardSpecialReportDark: Story = {
	args: {
		article: liveBlogStandardSpecialReportAppsFixture,
		colourScheme: 'dark',
	},
	parameters: appsParameters,
};

const liveBlogStandardSpecialReportAltAppsFixture: Article = {
	...AppsLiveBlogStandardNewsLight.args.article,
	theme: ArticleSpecial.SpecialReportAlt,
};

export const AppsLiveBlogStandardSpecialReportAltLight: Story = {
	args: {
		article: liveBlogStandardSpecialReportAltAppsFixture,
		colourScheme: 'light',
	},
	parameters: appsParameters,
};

export const AppsLiveBlogStandardSpecialReportAltDark: Story = {
	args: {
		article: liveBlogStandardSpecialReportAltAppsFixture,
		colourScheme: 'dark',
	},
	parameters: appsParameters,
};

export const WebLiveblogWithNoKeyEvents: Story = {
	args: {
		article: {
			...WebLiveBlogStandardNewsLight.args.article,
			frontendData: {
				...WebLiveBlogStandardNewsLight.args.article.frontendData,
				keyEvents: [],
			},
		},
	},
	parameters: webParameters,
};

export const AppsLiveblogSingleContributorLight = {
	args: {
		article: enhanceArticleType(LiveBlogSingleContributorFixture, 'Apps'),
		colourScheme: 'light',
	},
	parameters: appsParameters,
} satisfies Story;

export const AppsLiveblogSingleContributorDark: Story = {
	args: {
		article: AppsLiveblogSingleContributorLight.args.article,
		colourScheme: 'dark',
	},
	parameters: appsParameters,
};

const commentStandardOpinionAppsFixture: Article = enhanceArticleType(
	CommentStandardOpinionFixture,
	'Apps',
);

const commentStandardNewsAppsFixture: Article = {
	...commentStandardOpinionAppsFixture,
	theme: Pillar.News,
};

export const AppsCommentStandardNewsLight: Story = {
	args: {
		article: commentStandardNewsAppsFixture,
		colourScheme: 'light',
	},
	parameters: appsParameters,
};

export const AppsCommentStandardNewsDark: Story = {
	args: {
		article: commentStandardNewsAppsFixture,
		colourScheme: 'dark',
	},
	parameters: appsParameters,
};

const interactiveStandardNewsAppsFixture: Article = {
	...AppsStandardStandardNewsLight.args.article,
	design: ArticleDesign.Interactive,
};

export const AppsInteractiveStandardNewsLight: Story = {
	args: {
		article: interactiveStandardNewsAppsFixture,
		colourScheme: 'light',
	},
	parameters: appsParameters,
};

export const AppsInteractiveStandardNewsDark: Story = {
	args: {
		article: interactiveStandardNewsAppsFixture,
		colourScheme: 'dark',
	},
	parameters: appsParameters,
};

export const AppsAnalysisStandardNewsLight = {
	args: {
		article: enhanceArticleType(AnalysisStandardNewsFixture, 'Apps'),
		colourScheme: 'light',
	},
	parameters: appsParameters,
} satisfies Story;

export const AppsAnalysisStandardNewsDark: Story = {
	args: {
		article: AppsAnalysisStandardNewsLight.args.article,
		colourScheme: 'dark',
	},
	parameters: appsParameters,
};

const analysisStandardCultureAppsFixture: Article = {
	...AppsAnalysisStandardNewsLight.args.article,
	theme: Pillar.Culture,
};

export const AppsAnalysisStandardCultureLight: Story = {
	args: {
		article: analysisStandardCultureAppsFixture,
		colourScheme: 'light',
	},
	parameters: appsParameters,
};

export const AppsAnalysisStandardCultureDark: Story = {
	args: {
		article: analysisStandardCultureAppsFixture,
		colourScheme: 'dark',
	},
	parameters: appsParameters,
};

export const WebVideoStandardNewsLight = {
	args: {
		article: enhanceArticleType(VideoStandardNewsFixture, 'Web'),
	},
	parameters: webParameters,
} satisfies Story;

export const WebVideoStandardLabsLight: Story = {
	args: {
		article: {
			...WebVideoStandardNewsLight.args.article,
			theme: ArticleSpecial.Labs,
		},
	},
	parameters: webParameters,
};

export const AppsVideoStandardNewsLight = {
	args: {
		article: enhanceArticleType(VideoStandardNewsFixture, 'Apps'),
		colourScheme: 'light',
	},
	parameters: appsParameters,
} satisfies Story;

export const AppsVideoStandardNewsDark: Story = {
	args: {
		article: AppsVideoStandardNewsLight.args.article,
		colourScheme: 'dark',
	},
	parameters: appsParameters,
};
