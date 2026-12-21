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

const loadNewslettersPage = async (
	context: BrowserContext,
	page: Page,
	feFixture: FENewslettersPageType,
) => {
	await disableCMP(context);
	await loadPage({
		page,
		path: '/EmailNewsletters/https://www.theguardian.com/email-newsletters',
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
	test('lists the UK newsletters under their topics', async ({
		context,
		page,
	}) => {
		await loadNewslettersPage(context, page, AllNewslettersUK);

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
		await loadNewslettersPage(context, page, AllNewslettersAU);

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
