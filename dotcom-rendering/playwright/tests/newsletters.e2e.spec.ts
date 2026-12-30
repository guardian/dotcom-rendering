import type { BrowserContext, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { AllNewslettersAU } from '../../fixtures/generated/fe-newsletters/AllNewslettersAU';
import { AllNewslettersUK } from '../../fixtures/generated/fe-newsletters/AllNewslettersUK';
import {
	newslettersPageRedesignExperiment,
	newslettersPageRedesignParticipation,
} from '../../src/lib/newslettersPageRedesignExperiment';
import type { Switches } from '../../src/types/config';
import type { FENewslettersPageType } from '../../src/types/newslettersPage';
import { disableCMP } from '../lib/cmp';
import { loadPage } from '../lib/load-page';

const newslettersPath =
	'/EmailNewsletters/https://www.theguardian.com/email-newsletters';

type LoadNewslettersPageOptions = {
	group?: string;
	feFixture?: FENewslettersPageType;
	switchOverrides?: Switches;
};

const loadNewslettersPage = async (
	context: BrowserContext,
	page: Page,
	{
		group = newslettersPageRedesignExperiment.variant,
		feFixture = AllNewslettersUK,
		switchOverrides,
	}: LoadNewslettersPageOptions = {},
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
			switchOverrides,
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
			page.getByRole('region', { name: 'Selected newsletters' });

		test('selects newsletters, clears them, then signs up from the tray', async ({
			context,
			page,
		}) => {
			await page.route('**/email/many', (route) =>
				route.fulfill({ json: {} }),
			);
			await loadNewslettersPage(context, page, {
				switchOverrides: { emailSignupRecaptcha: false },
			});
			await expect(signUpTray(page)).toHaveCount(0);

			const firstEdition = page.getByRole('button', {
				name: /^(Sign up to )?First Edition( selected)?$/,
			});
			const selectBoth = async () => {
				await firstEdition.click();
				await page
					.getByRole('button', {
						name: 'Sign up to Saturday Edition',
					})
					.click();
			};

			// The cards and the tray are separate islands sharing a selection
			await selectBoth();
			await expect(firstEdition).toHaveAttribute('aria-pressed', 'true');
			await expect(signUpTray(page)).toContainText(
				'2 newsletters selected',
			);

			await signUpTray(page)
				.getByRole('button', { name: 'Clear all' })
				.click();
			await expect(signUpTray(page)).toHaveCount(0);
			await expect(firstEdition).toHaveAttribute('aria-pressed', 'false');

			await selectBoth();
			await signUpTray(page)
				.getByRole('button', { name: 'Continue with 2 newsletters' })
				.click();
			await signUpTray(page)
				.getByRole('textbox', { name: /^Enter your email/ })
				.fill('reader@example.com');

			const request = page.waitForRequest('**/email/many');
			await signUpTray(page)
				.getByRole('button', { name: 'Sign up to 2 newsletters' })
				.click();
			const body = new URLSearchParams((await request).postData() ?? '');
			expect(body.get('email')).toBe('reader@example.com');
			expect([
				body.get('listNames[0]'),
				body.get('listNames[1]'),
			]).toEqual(['morning-briefing', 'saturday-edition']);

			const confirmation = page.getByRole('region', {
				name: 'Newsletter sign-up confirmation',
			});
			await expect(confirmation).toContainText('You’re signed up!');
			await expect(firstEdition).toHaveAttribute('aria-pressed', 'false');

			await confirmation
				.getByRole('button', { name: 'Close sign-up confirmation' })
				.click();
			await expect(confirmation).toHaveCount(0);
		});
	});
});
