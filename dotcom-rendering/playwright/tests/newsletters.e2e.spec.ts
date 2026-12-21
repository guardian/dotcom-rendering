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
import { loadPage } from '../lib/load-page';

const newslettersPath =
	'/EmailNewsletters/https://www.theguardian.com/email-newsletters';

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
		path: newslettersPath,
		overrides: {
			feFixture,
			configOverrides: {
				serverSideABTests: newslettersPageRedesignParticipation(group),
			},
		},
	});
};

/**
 * Each title is rendered twice with one hidden by CSS, so only headings
 * exposed to assistive technology are matched
 */
const topicTitles = (page: Page) =>
	page
		.getByTestId('newsletters-page-redesign')
		.locator('section')
		.getByRole('heading', { level: 2 })
		.allInnerTexts();

const newslettersInTopic = (page: Page, title: string) =>
	page
		.getByTestId('newsletters-page-redesign')
		.locator('section')
		.filter({
			has: page.getByRole('heading', {
				level: 2,
				name: title,
				exact: true,
			}),
		})
		.getByRole('heading', { level: 3 })
		.allInnerTexts();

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

	test('lists the UK newsletters under their topics', async ({
		context,
		page,
	}) => {
		await loadNewslettersPage(context, page, {
			feFixture: AllNewslettersUK,
		});

		expect(await topicTitles(page)).toEqual([
			'Get started',
			'In depth',
			'Culture picks',
			'Weekend reads',
			'The world explained',
			'Sport',
			'In brief',
			'International correspondents',
			'Limited series',
		]);

		expect(await newslettersInTopic(page, 'Get started')).toEqual([
			'First Edition',
			'Saturday Edition',
			'Cluesletter',
			'Breaking News UK',
			'Feast',
			'The Guide',
		]);
	});

	test('shows AU topics split across blank-titled groups as one section', async ({
		context,
		page,
	}) => {
		await loadNewslettersPage(context, page, {
			feFixture: AllNewslettersAU,
		});

		expect(await topicTitles(page)).toEqual([
			'Australian news and politics',
			'Global Guardian',
			'UK',
			'US',
			'Culture',
			'Data and Technology',
			'Lifestyle',
			'Sport',
		]);

		expect(
			await newslettersInTopic(page, 'Australian news and politics'),
		).toEqual([
			'Politics, really',
			'Breaking News Australia',
			'Morning Mail',
			'Morning Mail: Weekend Edition',
			'Weekly Beast',
			'Clear Air Australia',
			'Five Great Reads',
			'Headlines AUS',
			'First Dog on the Moon',
			'Opinion AUS',
		]);
	});
});
