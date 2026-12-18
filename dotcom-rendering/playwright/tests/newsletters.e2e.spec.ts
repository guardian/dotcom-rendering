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

const loadNewslettersPage = async (
	context: BrowserContext,
	page: Page,
	{
		group = newslettersPageRedesignExperiment.variant,
		feFixture = AllNewslettersUK,
	}: { group?: string; feFixture?: FENewslettersPageType } = {},
) => {
	await disableCMP(context);
	await loadPage({
		page,
		path: '/EmailNewsletters/https://www.theguardian.com/email-newsletters',
		overrides: {
			feFixture,
			configOverrides: {
				serverSideABTests: newslettersPageRedesignParticipation(group),
			},
		},
	});
};

/** Topic titles in configured order; blank-titled groups join the one before */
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

test.describe('All newsletters page redesign', () => {
	test('shows the redesigned page in the variant', async ({
		context,
		page,
	}) => {
		await loadNewslettersPage(context, page);

		const main = page.getByTestId('newsletters-page-redesign');

		await expect(main).toBeVisible();
		await expect(
			main.getByRole('heading', {
				level: 1,
				name: 'Newsletters',
				exact: true,
			}),
		).toBeVisible();
		await expect(
			main.getByText(
				/^Choose from \d+ available newsletters\. The best Guardian journalism, free to your inbox\.$/,
			),
		).toBeVisible();
	});

	test('links to newsletter preferences in Manage My Account', async ({
		context,
		page,
	}) => {
		await loadNewslettersPage(context, page);

		const manageLink = page
			.getByTestId('newsletters-page-redesign')
			.getByRole('link', { name: 'Manage my newsletters' });

		await expect(manageLink).toHaveAttribute(
			'href',
			'https://manage.theguardian.com/email-prefs',
		);
		await expect(manageLink).toHaveAttribute(
			'data-link-name',
			'manage-my-newsletters',
		);
	});

	test('shows the existing page in the control group', async ({
		context,
		page,
	}) => {
		await loadNewslettersPage(context, page, {
			group: newslettersPageRedesignExperiment.control,
		});

		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Newsletters',
				exact: true,
			}),
		).toBeVisible();
		await expect(page.getByTestId('newsletters-page-redesign')).toHaveCount(
			0,
		);
	});

	for (const [edition, feFixture] of [
		['UK', AllNewslettersUK],
		['AU', AllNewslettersAU],
	] as const) {
		test(`lists every ${edition} newsletter under its topic, in order`, async ({
			context,
			page,
		}) => {
			await loadNewslettersPage(context, page, { feFixture });

			// Like `Section`, each title is rendered twice with one hidden by
			// CSS, so only count headings exposed to assistive technology
			const titles = await page
				.getByTestId('newsletters-page-redesign')
				.locator('section')
				.getByRole('heading', { level: 2 })
				.allInnerTexts();
			expect(titles.map((title) => title.trim())).toEqual(
				expectedTitles(feFixture),
			);

			await expect(page.locator('[data-newsletter-id]')).toHaveCount(
				expectedCardCount(feFixture),
			);
		});
	}

	test('sends a card seen event when a card scrolls into view', async ({
		context,
		page,
	}) => {
		const firstGroup = AllNewslettersUK.layout?.groups[0];
		const firstNewsletter = firstGroup?.newsletters[0];
		if (firstGroup === undefined || firstNewsletter === undefined) {
			throw new Error(
				'Expected the UK fixture to have a first newsletter',
			);
		}

		await loadNewslettersPage(context, page);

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
			carousel: firstGroup.title,
			cardPosition: 0,
			carouselPosition: 0,
		});
	});
});
