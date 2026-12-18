import { expect, test } from '@playwright/test';
import { createPuzzlePage } from '../../fixtures/manual/puzzlePage';
import { ORIGIN } from '../../playwright.config';
import { disableCMP } from '../lib/cmp';
import { loadPage } from '../lib/load-page';

for (const origin of [
	'https://tg.amuselabs.com',
	'https://staging.amuselabs.com',
]) {
	for (const [slug, puzzleType, group] of [
		['sudoku-easy', 'SUDOKU_EASY', 'logic-puzzles'],
		['sudoku-medium', 'SUDOKU_MEDIUM', 'logic-puzzles'],
		['sudoku-hard', 'SUDOKU_HARD', 'logic-puzzles'],
		['sudoku-killer', 'SUDOKU_KILLER', 'logic-puzzles'],
		['word-wheel', 'WORDWHEEL', 'word-games'],
	] as const) {
		test(`${origin}: More Puzzles opens the ${slug} calendar in the parent`, async ({
			context,
			page,
		}) => {
			await disableCMP(context);
			const calendar = `/puzzles-and-games/${group}/${slug}/archive`;
			const message = JSON.stringify({
				type: 'NAVIGATE',
				destination: 'calendar',
				puzzleType,
			});
			// Cover object payloads from staging and the agreed JSON strings from production.
			const payload =
				origin === 'https://staging.amuselabs.com'
					? message
					: `JSON.stringify(${message})`;
			await context.route(`${origin}/**`, (route) =>
				route.fulfill({
					contentType: 'text/html',
					body: `<button onclick='parent.postMessage(${payload},${JSON.stringify(ORIGIN)})'>More Puzzles</button>`,
				}),
			);
			await page.route(`**${calendar}`, (route) =>
				route.fulfill({
					contentType: 'text/html',
					body: '<h1>Guardian calendar</h1>',
				}),
			);
			await loadPage({
				page,
				path: `/PuzzlePage/https://www.theguardian.com/puzzles-and-games/${group}/${slug}/2026-12-16`,
				overrides: {
					configOverrides: { edition: 'INT', ajaxUrl: '' },
					feFixture: createPuzzlePage(slug, {
						isAdFreeUser: true,
						instance: {
							title: slug,
							gameUrl: `${origin}/pmm/sudoku?id=fixture`,
						},
					}),
				},
			});
			await page
				.frameLocator(`iframe[title="${slug}"]`)
				.getByRole('button', { name: 'More Puzzles' })
				.click();
			await expect(page).toHaveURL(
				new URL(calendar, page.url()).toString(),
			);
			await expect(
				page.getByRole('heading', { name: 'Guardian calendar' }),
			).toBeVisible();
		});
	}
}
