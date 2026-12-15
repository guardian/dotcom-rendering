import type { BrowserContext, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { AllNewslettersUK } from '../../fixtures/generated/fe-newsletters/AllNewslettersUK';
import {
	newslettersPageRedesignExperiment,
	newslettersPageRedesignParticipation,
} from '../../src/lib/newslettersPageRedesignExperiment';
import { disableCMP } from '../lib/cmp';
import { loadPage } from '../lib/load-page';

const newslettersPath =
	'/EmailNewsletters/https://www.theguardian.com/email-newsletters';

const loadNewslettersPage = async (
	context: BrowserContext,
	page: Page,
	group: string,
) => {
	await disableCMP(context);
	await loadPage({
		page,
		path: newslettersPath,
		overrides: {
			feFixture: AllNewslettersUK,
			configOverrides: {
				serverSideABTests: newslettersPageRedesignParticipation(group),
			},
		},
	});
};

test.describe('All newsletters page redesign', () => {
	test('shows the redesigned page in the variant', async ({
		context,
		page,
	}) => {
		await loadNewslettersPage(
			context,
			page,
			newslettersPageRedesignExperiment.variant,
		);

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
		await loadNewslettersPage(
			context,
			page,
			newslettersPageRedesignExperiment.variant,
		);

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
		await loadNewslettersPage(
			context,
			page,
			newslettersPageRedesignExperiment.control,
		);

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
});
