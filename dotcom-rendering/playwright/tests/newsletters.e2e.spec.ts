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

	test('shows the topics for the AU edition', async ({ context, page }) => {
		await loadNewslettersPage(context, page, {
			feFixture: AllNewslettersAU,
		});

		// The AU fixture splits a topic across blank-titled groups; merging them
		// is unit tested in newslettersPageSections.test.ts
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

	test.describe('topic navigation', () => {
		const topicNav = (page: Page) =>
			page.locator('[data-component="newsletters-page-topic-nav"]');
		const currentPill = (page: Page) =>
			topicNav(page).locator('a[aria-current="location"]');
		const topicSection = (page: Page, title: string) =>
			page.locator(`section[data-link-name="${title}"]`);
		const scrollToTopic = (page: Page, title: string) =>
			topicSection(page, title).evaluate((section) =>
				section.scrollIntoView({ block: 'start' }),
			);
		test('links to every topic, with none selected above the topics', async ({
			context,
			page,
		}) => {
			await loadNewslettersPage(context, page);
			const nav = topicNav(page);
			await expect(nav).toContainText('Explore newsletters by topic');
			expect(await nav.getByRole('link').allInnerTexts()).toEqual(
				await topicTitles(page),
			);
			await expect(currentPill(page)).toHaveCount(0);
		});
		test('jumps to a topic, clear of the bar, and selects it', async ({
			context,
			page,
		}) => {
			await page.emulateMedia({ reducedMotion: 'reduce' });
			await loadNewslettersPage(context, page);
			const nav = topicNav(page);
			await nav.getByRole('link', { name: 'Sport', exact: true }).click();
			await expect(nav).toContainText('Jump to topic');
			await expect(currentPill(page)).toHaveText('Sport');
			// The section starts at the bar's bottom rule, not under the bar.
			// The 1px allows for sections at fractional offsets.
			const navBox = await nav.boundingBox();
			const sectionBox = await topicSection(page, 'Sport').boundingBox();
			expect(sectionBox!.y).toBeGreaterThanOrEqual(
				navBox!.y + navBox!.height - 1,
			);
		});
		test('follows the topic in view as the reader scrolls', async ({
			context,
			page,
		}) => {
			await loadNewslettersPage(context, page);
			await scrollToTopic(page, 'In depth');
			await expect(currentPill(page)).toHaveText('In depth');
			await scrollToTopic(page, 'Weekend reads');
			await expect(currentPill(page)).toHaveText('Weekend reads');
		});
		test('keeps the current pill in view on mobile, without the page overflowing', async ({
			context,
			page,
		}) => {
			await page.setViewportSize({ width: 375, height: 812 });
			await loadNewslettersPage(context, page);
			await scrollToTopic(page, 'Limited series');
			await expect(currentPill(page)).toHaveText('Limited series');
			await expect(currentPill(page)).toBeInViewport();
			expect(
				await page.evaluate(
					() =>
						document.documentElement.scrollWidth <=
						document.documentElement.clientWidth,
				),
			).toBe(true);
		});
	});

	test.describe('selecting newsletters', () => {
		const signUpTray = (page: Page) =>
			page.locator('[data-component="newsletters-page-sign-up-tray"]');
		const unselectedButtons = (page: Page) =>
			page
				.getByTestId('newsletters-page-redesign')
				.getByRole('button', { name: /^Sign up to / });

		test('shows the selection in the sign-up tray, and clears it', async ({
			context,
			page,
		}) => {
			await loadNewslettersPage(context, page);
			await expect(signUpTray(page)).toHaveCount(0);

			await page
				.getByRole('button', { name: 'Sign up to First Edition' })
				.click();
			await page
				.getByRole('button', { name: 'Sign up to Saturday Edition' })
				.click();

			await expect(
				page.getByRole('button', { name: 'First Edition selected' }),
			).toHaveAttribute('aria-pressed', 'true');
			await expect(signUpTray(page)).toContainText(
				'2 newsletters selected',
			);
			await expect(
				signUpTray(page).getByRole('button', {
					name: 'Continue with 2 newsletters',
				}),
			).toBeVisible();

			await signUpTray(page)
				.getByRole('button', { name: 'Clear all' })
				.click();

			await expect(signUpTray(page)).toHaveCount(0);
			await expect(
				page.getByRole('button', { name: 'Sign up to First Edition' }),
			).toHaveAttribute('aria-pressed', 'false');
		});

		test('keeps the cards in place on mobile as newsletters are selected', async ({
			context,
			page,
		}) => {
			await page.setViewportSize({ width: 375, height: 812 });
			await loadNewslettersPage(context, page);

			// Each click turns the first unselected button into a selected one
			for (let i = 0; i < 3; i++) {
				await unselectedButtons(page).first().click();
			}
			await expect(signUpTray(page)).toContainText(
				'3 newsletters selected',
			);

			// Focusing a card button mustn't scroll its list of cards sideways
			const scrolledCardLists = await page
				.getByTestId('newsletters-page-redesign')
				.locator('section ul')
				.evaluateAll(
					(lists) =>
						lists.filter(
							(list) =>
								list.scrollLeft !== 0 &&
								list.closest(
									'[data-component="newsletters-page-topic-nav"]',
								) === null,
						).length,
				);
			expect(scrolledCardLists).toBe(0);
		});
	});
});
