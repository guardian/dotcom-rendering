import type { BrowserContext, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { AllNewslettersAU } from '../../fixtures/generated/fe-newsletters/AllNewslettersAU';
import { AllNewslettersUK } from '../../fixtures/generated/fe-newsletters/AllNewslettersUK';
import {
	newslettersPageRedesignExperiment,
	newslettersPageRedesignParticipation,
} from '../../src/lib/newslettersPageRedesignExperiment';
import type { FENewslettersPageType } from '../../src/types/newslettersPage';
import { disableCMP } from '../lib/cmp';
import { waitForIsland } from '../lib/islands';
import { loadPage } from '../lib/load-page';
import { ADDITIONAL_REQUEST_PATH, interceptOphanRequest } from '../lib/ophan';

const newslettersPath =
	'/EmailNewsletters/https://www.theguardian.com/email-newsletters';

const loadVariant = async (
	context: BrowserContext,
	page: Page,
	feFixture: FENewslettersPageType,
) => {
	await disableCMP(context);
	await loadPage({
		page,
		path: newslettersPath,
		overrides: {
			feFixture,
			configOverrides: {
				serverSideABTests: newslettersPageRedesignParticipation(
					newslettersPageRedesignExperiment.variant,
				),
			},
		},
	});
};

/** Topic titles in configured order; blank titles continue the topic above */
const expectedTitles = (fixture: FENewslettersPageType) =>
	(fixture.layout?.groups ?? [])
		.map(({ title }) => title.trim())
		.filter((title) => title !== '');

/** Newsletters in the layout that are active (present in the payload) */
const expectedCardCount = (fixture: FENewslettersPageType) => {
	const active = new Set(fixture.newsletters.map((n) => n.identityName));
	return (fixture.layout?.groups ?? [])
		.flatMap(({ newsletters }) => newsletters)
		.filter((id) => active.has(id)).length;
};

/**
 * `Section` renders each title twice (left column and above the content) and
 * hides one with CSS, so only count headings exposed to assistive technology.
 */
const sectionTitles = (page: Page) =>
	page
		.getByTestId('newsletters-page-redesign')
		.locator('section')
		.getByRole('heading', { level: 2 })
		.allInnerTexts();

test.describe('All newsletters page redesign: browse by topic', () => {
	for (const [edition, fixture] of [
		['UK', AllNewslettersUK],
		['AU', AllNewslettersAU],
	] as const) {
		test(`lists every ${edition} newsletter under its topic, in order`, async ({
			context,
			page,
		}) => {
			await loadVariant(context, page, fixture);

			const titles = (await sectionTitles(page)).map((t) => t.trim());
			expect(titles).toEqual(expectedTitles(fixture));

			await expect(page.locator('[data-newsletter-id]')).toHaveCount(
				expectedCardCount(fixture),
			);
		});
	}

	test('does not show newsletters in carousels', async ({
		context,
		page,
	}) => {
		await loadVariant(context, page, AllNewslettersUK);

		await expect(
			page.locator('gu-island[name="CarouselForNewsletters"]'),
		).toHaveCount(0);
	});

	test('sends a card seen event when a card scrolls into view', async ({
		context,
		page,
	}) => {
		await loadVariant(context, page, AllNewslettersUK);

		const firstNewsletter = AllNewslettersUK.layout?.groups[0]
			?.newsletters[0] as string;

		const cardSeen = interceptOphanRequest({
			page,
			path: ADDITIONAL_REQUEST_PATH,
			searchParamMatcher: (params) =>
				params
					.get('componentEvent')
					?.includes(`DCR NewsletterCard ${firstNewsletter}`) ??
				false,
		});

		await waitForIsland(page, 'NewslettersPageGroupCards');

		const request = await cardSeen;
		const event = JSON.parse(
			new URL(request.url()).searchParams.get('componentEvent') ?? '{}',
		) as {
			action: string;
			abTest: { name: string; variant: string };
			value: string;
		};

		expect(event.action).toBe('VIEW');
		expect(event.abTest).toEqual({
			name: newslettersPageRedesignExperiment.name,
			variant: newslettersPageRedesignExperiment.variant,
		});
		expect(JSON.parse(event.value)).toMatchObject({
			eventDescription: 'card-viewed',
			newsletterId: firstNewsletter,
			carousel: expectedTitles(AllNewslettersUK)[0],
			cardPosition: 0,
			carouselPosition: 0,
		});
	});
});
