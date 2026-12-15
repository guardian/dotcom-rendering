const { execFileSync } = require('node:child_process');
const fs = require('node:fs/promises');
const { resolve } = require('node:path');
const { config } = require('../../fixtures/config');
const { configOverrides } = require('../../fixtures/config-overrides');
const { switchOverrides } = require('../../fixtures/switch-overrides');
const newslettersPageSchema = require('../../src/model/newsletter-page-schema.json');
const {
	validateAsAllEditorialNewslettersPageType,
	validateAsCricketMatchPageType,
	validateAsFEArticle,
	validateAsFootballMatchListPage,
} = require('../../src/model/validate');

const root = resolve(__dirname, '..', '..');

/**
 * gen-fixtures.js
 *
 * A script to automatically download the latest json data for a production article and
 * insert it into a fixture file to use for testing. In particular, we use these fixtures
 * for our layout stories
 *
 * Edit the articles array below to add or amend the urls that we use. The script will fetch
 * ${article.url}.json?dcr and save the response in ${article.name}.ts in the fixtures folder
 *
 * Usage
 * $ make gen-fixtures
 */

const articles = [
	{
		name: 'Standard',
		url: 'https://www.theguardian.com/world/2013/jun/06/nsa-phone-records-verizon-court-order',
	},
	{
		name: 'Gallery',
		url: 'https://www.theguardian.com/artanddesign/gallery/2025/jun/06/the-week-around-the-world-in-20-pictures',
	},
	{
		name: 'GalleryLabs',
		url: 'https://www.theguardian.com/uncommon-holidays/gallery/2025/apr/28/mysterious-islands-medieval-castles-monets-gardens-must-see-places-normandy-in-pictures',
	},
	{
		name: 'Audio',
		url: 'https://www.theguardian.com/news/audio/2026/mar/06/what-i-see-in-clinic-is-never-a-set-of-labels-are-we-in-danger-of-overdiagnosing-mental-illness--podcast',
	},
	{
		name: 'StandardWithVideo',
		url: 'https://www.theguardian.com/world/2013/jun/06/nsa-phone-records-verizon-court-order',
	},
	{
		name: 'Analysis',
		url: 'https://www.theguardian.com/world/2020/feb/10/irish-general-election-everything-you-need-to-know',
	},
	{
		name: 'Comment',
		url: 'https://www.theguardian.com/commentisfree/2020/feb/10/austerity-level-up-newcastle-budget-cuts',
	},
	{
		name: 'Feature',
		url: 'https://www.theguardian.com/film/2020/feb/10/quotes-of-the-oscars-2020',
	},
	{
		name: 'Live',
		url: 'https://www.theguardian.com/science/live/2021/feb/19/mars-landing-nasa-perseverance-rover-briefing-latest-live-news-updates',
	},
	{
		name: 'LiveBlogSingleContributor',
		url: 'https://www.theguardian.com/politics/live/2023/dec/13/james-cleverly-rwanda-bill-immigration-asylum-rishi-sunak-keir-starmer-pmqs-politics-live-latest',
	},
	{
		name: 'Dead',
		url: 'https://www.theguardian.com/science/live/2021/feb/19/mars-landing-nasa-perseverance-rover-briefing-latest-live-news-updates',
	},
	{
		name: 'Editorial',
		url: 'https://www.theguardian.com/commentisfree/2021/feb/03/the-guardian-view-on-quarantine-an-old-method-and-a-vital-one',
	},
	{
		name: 'Letter',
		url: 'https://www.theguardian.com/world/2021/apr/05/why-is-a-womans-work-never-done',
	},
	{
		name: 'SpecialReport',
		url: 'https://www.theguardian.com/environment/2019/oct/14/how-rein-in-fossil-fuel-industry-eight-ideas',
	},
	{
		name: 'Interview',
		url: 'https://www.theguardian.com/global/2020/feb/09/halima-aden-model-activist-hijab-refugee-fashion-we-all-deserve-representation',
	},
	{
		name: 'MatchReport',
		url: 'https://www.theguardian.com/football/2021/feb/05/andre-ayew-sparks-swansea-victory-over-norwich-to-close-gap-at-top',
	},
	{
		name: 'PhotoEssay',
		url: 'https://www.theguardian.com/travel/2020/dec/09/my-year-of-roaming-free-in-cornwall-photo-essay-cat-vinton',
	},
	{
		name: 'Recipe',
		url: 'https://www.theguardian.com/food/2021/feb/06/meera-sodhas-vegan-recipe-for-spring-onion-pancakes',
	},
	{
		name: 'Review',
		url: 'https://www.theguardian.com/tv-and-radio/2020/jan/17/sex-education-season-two-review-netflix',
	},
	{
		name: 'Quiz',
		url: 'https://www.theguardian.com/football/that-1980s-sports-blog/2020/jun/12/sports-quiz-football-in-the-1980s',
	},
	{
		name: 'Labs',
		url: 'https://www.theguardian.com/whats-in-your-blood-/2018/oct/11/royal-ancestry-genetics-things-to-consider',
	},
	{
		name: 'LabsImmersiveParrtjima',
		url: 'https://www.theguardian.com/parrtjima-2025-where-ancient-stories-come-to-light/2025/jan/15/ancient-stories-in-a-new-light-what-to-expect-as-parrtjima-returns-to-the-red-centre',
	},
	{
		name: 'LabsImmersiveVictorianWater',
		url: 'https://www.theguardian.com/victorian-government-make-every-drop-count/2026/mar/06/small-changes-big-wins-simple-ways-to-save-water-at-home',
	},
	{
		name: 'LabsImmersiveGlobalX',
		url: 'https://www.theguardian.com/global-x-invest-in-innovation/2026/apr/02/rare-earth-the-commodities-powering-our-ai-future',
	},
	{
		name: 'LabsImmersiveFakeSpielberg',
		url: 'https://www.theguardian.com/audible-true-crime-and-investigations/2026/jul/10/the-fake-spielberg-the-story-of-a-hollywood-conman',
	},
	{
		name: 'NumberedList',
		url: 'https://www.theguardian.com/technology/2019/dec/17/best-smartphone-2019-iphone-oneplus-samsung-and-huawei-compared-and-ranked',
	},
	{
		name: 'NewsletterSignup',
		url: 'https://www.theguardian.com/football/2022/mar/22/sign-up-for-our-new-womens-football-newsletter-moving-the-goalposts',
	},
	{
		name: 'Explainer',
		url: 'https://www.theguardian.com/australia-news/2022/aug/21/what-is-an-indigenous-treaty-and-how-would-it-work-in-australia',
	},
	{
		name: 'PictureWithAvatarNoStandfirst',
		url: 'https://www.theguardian.com/commentisfree/picture/2021/apr/25/nicola-jennings-no-10-boris-johnson-conservatives-sleaze-scandal-cartoon',
	},
	{
		name: 'PictureWithAvatarAndStandfirst',
		url: 'https://www.theguardian.com/commentisfree/picture/2026/aug/12/making-fun-of-the-english-is-an-australian-national-pastime-but-the-drought-in-britain-isnt-funny-at-all',
	},
	{
		name: 'PictureWithStandfirstNoAvatar',
		url: 'https://www.theguardian.com/football/picture/2026/sep/29/david-squires-on-manchester-city-verdict-nations-league-israel-republic-of-ireland',
	},
	{
		name: 'Video',
		url: 'https://www.theguardian.com/sport/video/2023/nov/20/atp-finals-djokovic-beats-sinner-to-claim-record-seventh-title-video',
	},
	{
		name: 'AffiliateProductShowcase',
		url: 'https://www.theguardian.com/thefilter/2026/may/04/things-you-loved-most-april-2026',
	},
	{
		name: 'AffiliateProductStandard',
		url: 'https://www.theguardian.com/thefilter-us/2025/dec/25/glass-food-containers-to-store-leftovers',
	},
];

const HEADER = `/**
* DO NOT EDIT THIS FILE!
*
* This file was automatically generated using the gen-fixtures.js script. Any edits
* you make here will be lost.
*
* If the data in these fixtures is not what you expect then
*
* 1. Refresh the data using 'make gen-fixtures' or
* 2. if the latest live data is not what you need, then consider editing
*    gen-fixtures.js directly.
*/

`;

// Article fixtures
const requests = articles.map((article) => {
	return fetch(`${article.url}.json?dcr`)
		.then((res) => res.json())
		.then((frontendJson) => {
			// Override config
			frontendJson.config = { ...config, ...configOverrides };
			// Override switches
			frontendJson.config.switches = {
				...frontendJson.config.switches,
				...switchOverrides,
			};

			// Override this config property but only for Labs articles
			// TODO: Remove this once we are fully typing the config property
			// and no longer need to use a fixed `config.js` object to replace
			// the live one
			if (frontendJson.format.theme === 'Labs') {
				frontendJson.config.isPaidContent = true;
			}

			// Manual hack for LiveBlog vs DeadBlog
			if (
				article.name === 'Live' ||
				article.name === 'LiveBlogSingleContributor'
			) {
				frontendJson.format.design = 'LiveBlogDesign';
			}

			const frontendData = validateAsFEArticle(frontendJson);

			// Write the new frontend fixture data
			const frontendContents = `${HEADER}
				import type { FEArticle } from '../../../src/frontend/feArticle';

				export const ${article.name}: FEArticle = ${JSON.stringify(
					frontendData,
					null,
					4,
				)}
			`;

			return fs.writeFile(
				`${root}/fixtures/generated/fe-articles/${article.name}.ts`,
				frontendContents,
				'utf8',
			);
		})
		.then(() => `${article.name}.ts`)
		.catch((err) => {
			throw new Error(`Failed to create ${article.name}.ts`, {
				cause: err,
			});
		});
});

// Images fixture
requests.push(
	fetch(
		'https://www.theguardian.com/travel/2020/dec/09/my-year-of-roaming-free-in-cornwall-photo-essay-cat-vinton.json?dcr',
	)
		.then((res) => res.json())
		.then((json) => {
			const images = json.blocks[0].elements.filter(
				(element) =>
					element._type ===
					'model.dotcomrendering.pageElements.ImageBlockElement',
			);

			const type = Array.isArray(images)
				? '[' + images.map(() => 'ImageBlockElement').join(',') + ']'
				: 'unknown';

			// Write the new fixture data
			const contents = `${HEADER}
			import type { ImageBlockElement } from '../../src/types/content';

			export const images: ${type} = ${JSON.stringify(images, null, 4)}`;
			return fs.writeFile(
				`${root}/fixtures/generated/images.ts`,
				contents,
				'utf8',
			);
		})
		.then(() => 'images.ts')
		.catch((err) => {
			throw new Error('Failed to create images.ts', { cause: err });
		}),
);

// Series
requests.push(
	fetch(
		'https://api.nextgen.guardianapps.co.uk/series/tv-and-radio/series/tv-review.json?dcr',
	)
		.then((res) => res.json())
		.then((json) => {
			// Write the new fixture data
			const contents = `${HEADER}export const series = ${JSON.stringify(
				json,
				null,
				4,
			)}`;
			return fs.writeFile(
				`${root}/fixtures/generated/series.ts`,
				contents,
				'utf8',
			);
		})
		.then(() => 'series.ts')
		.catch((err) => {
			throw new Error('Failed to create series.ts', { cause: err });
		}),
);

// Story package
requests.push(
	fetch(
		'https://api.nextgen.guardianapps.co.uk/story-package/science/2021/feb/18/life-on-mars-nasa-keeps-looking-with-perseverance-rover-mission.json?dcr=true',
	)
		.then((res) => res.json())
		.then((json) => {
			// Write the new fixture data
			const contents = `${HEADER}
			import type { FEStoryPackage } from '../../src/frontend/feArticle';

			export const storyPackage: FEStoryPackage = ${JSON.stringify(json, null, 4)}`;
			return fs.writeFile(
				`${root}/fixtures/generated/story-package.ts`,
				contents,
				'utf8',
			);
		})
		.then(() => 'story-package.ts')
		.catch((err) => {
			throw new Error('Failed to create story-package.ts', {
				cause: err,
			});
		}),
);

requests.push(
	fetch('https://www.theguardian.com/football/live.json?dcr=true')
		.then((res) => res.json())
		.then((json) => {
			// These configs are returning from frontend
			// but are not necessary for football pages
			delete json.config.hasLiveBlogTopAd;
			delete json.config.userAttributesApiUrl;
			delete json.config.weatherapiurl;
			delete json.config.isAdFree;
			delete json.config.userBenefitsApiUrl;
			delete json.config.frontendSentryDsn;

			const footballMatchListPage = validateAsFootballMatchListPage(json);

			// Write the new frontend fixture data
			const contents = `${HEADER}
			import type { FEFootballMatchListPage } from '../../src/frontend/feFootballMatchListPage';

			export const footballData: FEFootballMatchListPage = ${JSON.stringify(
				footballMatchListPage,
				null,
				4,
			)}
		`;

			return fs.writeFile(
				`${root}/fixtures/generated/football-live.ts`,
				contents,
				'utf8',
			);
		})
		.then(() => 'football-live.ts')
		.catch((err) => {
			throw new Error('Failed to create football-live.ts', {
				cause: err,
			});
		}),
);

requests.push(
	// This match data will expire after two months, find a new match if this needs updating
	fetch(
		'https://www.theguardian.com/sport/cricket/match/2026-06-04/england-cricket-team.json?dcr',
	)
		.then((res) => res.json())
		.then((json) => {
			// These configs are returning from frontend
			// but are not necessary for cricket pages
			delete json.config.hasLiveBlogTopAd;
			delete json.config.userAttributesApiUrl;
			delete json.config.weatherapiurl;
			delete json.config.isAdFree;
			delete json.config.userBenefitsApiUrl;
			delete json.config.frontendSentryDsn;

			const cricketMatchData = validateAsCricketMatchPageType(json);

			// Write the new frontend fixture data
			const contents = `${HEADER}
			import type { FECricketMatchPage } from '../../src/frontend/feCricketMatchPage';

			export const cricketMatchData: FECricketMatchPage = ${JSON.stringify(
				cricketMatchData,
				null,
				4,
			)}
		`;

			return fs.writeFile(
				`${root}/fixtures/generated/cricket-match.ts`,
				contents,
				'utf8',
			);
		})
		.then(() => 'cricket-match.ts')
		.catch((err) => {
			throw new Error('Failed to create cricket-match.ts', {
				cause: err,
			});
		}),
);

/**
 * The all newsletters page is the same URL for every edition, with Frontend
 * choosing the edition from the GU_EDITION cookie. The UK and AU editions
 * have quite different layouts (AU has many untitled groups), so we
 * generate a fixture for each.
 */
const newslettersEditions = ['UK', 'AU'];

for (const edition of newslettersEditions) {
	const name = `AllNewsletters${edition}`;

	requests.push(
		fetch('https://www.theguardian.com/email-newsletters.json?dcr=true', {
			headers: { Cookie: `GU_EDITION=${edition}` },
		})
			.then((res) => res.json())
			.then((json) => {
				if (json.editionId !== edition) {
					throw new Error(
						`Expected editionId ${edition} but received ${json.editionId}`,
					);
				}

				// Frontend sends more properties than DCR reads, so keep only
				// those in FENewslettersPageType for the fixture to type-check
				const pickKnown = (data, schema) =>
					Object.fromEntries(
						Object.entries(data).filter(
							([key]) => key in schema.properties,
						),
					);

				const page = {
					...pickKnown(json, newslettersPageSchema),
					config: pickKnown(
						json.config,
						newslettersPageSchema.properties.config,
					),
					// Requesting the .json endpoint leaks the suffix into these
					// fields, so set them to the values for the page itself
					id: '/email-newsletters',
					canonicalUrl:
						'https://www.theguardian.com/email-newsletters',
				};

				const newslettersPage =
					validateAsAllEditorialNewslettersPageType(page);

				// Write the new frontend fixture data
				const contents = `${HEADER}
import type { FENewslettersPageType } from '../../../src/types/newslettersPage';

export const ${name}: FENewslettersPageType = ${JSON.stringify(
					newslettersPage,
					null,
					4,
				)}
`;

				return fs.writeFile(
					`${root}/fixtures/generated/fe-newsletters/${name}.ts`,
					contents,
					'utf8',
				);
			})
			.then(() => `${name}.ts`)
			.catch((err) => {
				throw new Error(`Failed to create ${name}.ts`, {
					cause: err,
				});
			}),
	);
}

Promise.allSettled(requests)
	.then((results) => {
		const successful = results.filter(
			({ status }) => status === 'fulfilled',
		);
		const failed = results.filter(({ status }) => status === 'rejected');

		if (successful.length > 0) {
			console.log(
				`\n✅ Successfully created ${successful.length} / ${requests.length} fixtures:\n`,
				...successful.map(({ value }) => `${String(value)}\n`),
			);
		}

		if (failed.length > 0) {
			console.error(
				`❌ Failed to create ${failed.length} / ${requests.length} fixtures, with errors:\n`,
				...failed.flatMap(({ reason }) => [reason, `\n`]),
			);

			process.exitCode = 1;
		}

		console.log('Generation complete, formatting successful fixtures...');

		try {
			execFileSync('prettier', [
				'./fixtures/**/*',
				'--write',
				'--log-level',
				'error',
			]);
			console.log('✅ Formatting complete.');
		} catch (err) {
			console.error('\n❌ Failed to format fixtures:\n', err);
			process.exitCode = 1;
		}
	})
	.catch((err) => {
		console.error('❌ Unexpected error occurred:\n', err);
		process.exitCode = 1;
	});
