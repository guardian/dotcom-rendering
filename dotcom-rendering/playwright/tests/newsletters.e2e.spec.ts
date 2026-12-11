import { expect, test } from '@playwright/test';
import { AllNewsletters } from '../../fixtures/generated/fe-newsletters/AllNewsletters';
import { newslettersPageRedesignExperiment } from '../../src/lib/newslettersPageRedesignExperiment';
import { disableCMP } from '../lib/cmp';
import { loadPage } from '../lib/load-page';

const newslettersPath =
	'/EmailNewsletters/https://api.nextgen.guardianapps.co.uk/email-newsletters';
test.describe('All newsletters page', () => {
	test('renders the redesigned page header for the variant', async ({
		context,
		page,
	}) => {
		await disableCMP(context);
		await loadPage({
			page,
			path: newslettersPath,
			overrides: {
				feFixture: AllNewsletters,
				configOverrides: {
					serverSideABTests: {
						[newslettersPageRedesignExperiment.name]:
							newslettersPageRedesignExperiment.variant,
					},
				},
			},
		});
		await expect(
			page.getByRole('heading', { name: 'Newsletters' }),
		).toBeVisible();
		await expect(
			page.getByText(
				'Choose from 3 available newsletters. The best Guardian journalism, free to your inbox.',
			),
		).toBeVisible();
		const manageLink = page.getByRole('link', {
			name: 'Manage my newsletters',
		});
		await expect(manageLink).toHaveAttribute(
			'data-link-name',
			'manage-my-newsletters',
		);
	});
	test('routes signed-out readers to sign-in', async ({ context, page }) => {
		await disableCMP(context);
		await loadPage({
			page,
			path: newslettersPath,
			overrides: {
				feFixture: AllNewsletters,
				configOverrides: {
					serverSideABTests: {
						[newslettersPageRedesignExperiment.name]:
							newslettersPageRedesignExperiment.variant,
					},
				},
			},
		});
		const manageLink = page.getByRole('link', {
			name: 'Manage my newsletters',
		});
		await expect(manageLink).toBeVisible();
		const href = await manageLink.getAttribute('href');
		expect(href).toContain('profile.theguardian.com/signin');
		expect(href).toContain(
			'returnUrl=https%3A%2F%2Fwww.theguardian.com%2Femail-newsletters',
		);
	});
});
