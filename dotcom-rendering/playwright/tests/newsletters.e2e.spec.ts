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

	test.describe('topic navigation', () => {
		const topicNav = (page: Page) =>
			page.locator('[data-component="newsletters-page-topic-nav"]');

		const currentPill = (page: Page) =>
			topicNav(page).locator('a[aria-current="location"]');

		test('links to every topic, in order, between the header and the first topic', async ({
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

			const navBox = await nav.boundingBox();
			const headerBox = await page
				.getByTestId('newsletters-page-redesign')
				.locator('header')
				.boundingBox();
			const firstTopicBox = await page
				.locator('section#topic-get-started')
				.boundingBox();
			expect(navBox!.y).toBeGreaterThanOrEqual(
				headerBox!.y + headerBox!.height - 1,
			);
			expect(firstTopicBox!.y).toBeGreaterThanOrEqual(
				navBox!.y + navBox!.height - 1,
			);
		});

		test('jumps to a topic, clear of the bar, which sticks and selects it', async ({
			context,
			page,
		}) => {
			await page.emulateMedia({ reducedMotion: 'reduce' });
			await loadNewslettersPage(context, page);

			const nav = topicNav(page);
			await nav.getByRole('link', { name: 'Sport', exact: true }).click();

			await expect(nav).toHaveAttribute('data-stuck', 'true');
			await expect(nav).toContainText('Jump to topic');
			await expect(currentPill(page)).toHaveText('Sport');

			const navBox = await nav.boundingBox();
			const headingBox = await page
				.locator('section#topic-sport')
				.getByRole('heading', { level: 2 })
				.boundingBox();
			expect(Math.round(navBox!.y)).toBe(0);
			expect(headingBox!.y).toBeGreaterThanOrEqual(navBox!.height);

			// The section's top rule is visible below the bar and its own rule
			const sectionBox = await page
				.locator('section#topic-sport')
				.boundingBox();
			expect(sectionBox!.y).toBeGreaterThan(navBox!.height + 1);
		});

		test('follows the topic in view as the reader scrolls', async ({
			context,
			page,
		}) => {
			await loadNewslettersPage(context, page);

			await page
				.locator('section#topic-in-depth')
				.scrollIntoViewIfNeeded();
			await page.evaluate(() =>
				document
					.getElementById('topic-in-depth')
					?.scrollIntoView({ block: 'start' }),
			);
			await expect(currentPill(page)).toHaveText('In depth');

			await page.evaluate(() =>
				document
					.getElementById('topic-weekend-reads')
					?.scrollIntoView({ block: 'start' }),
			);
			await expect(currentPill(page)).toHaveText('Weekend reads');
		});

		test('scrolls the pills sideways on mobile, without the page overflowing', async ({
			context,
			page,
		}) => {
			await page.setViewportSize({ width: 375, height: 812 });
			await loadNewslettersPage(context, page);

			const pillRow = topicNav(page).getByRole('navigation');
			const { rowOverflows, pageOverflows } = await pillRow.evaluate(
				(row) => ({
					rowOverflows: row.scrollWidth > row.clientWidth,
					pageOverflows:
						document.documentElement.scrollWidth >
						document.documentElement.clientWidth,
				}),
			);
			expect(rowOverflows).toBe(true);
			expect(pageOverflows).toBe(false);

			await page.evaluate(() =>
				document
					.getElementById('topic-limited-series')
					?.scrollIntoView({ block: 'start' }),
			);
			const lastPill = topicNav(page).getByRole('link', {
				name: 'Limited series',
			});
			await expect(lastPill).toHaveAttribute('aria-current', 'location');
			await expect(lastPill).toBeInViewport();
		});
	});
});
