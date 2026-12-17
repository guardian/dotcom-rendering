import type { ComponentEvent } from '@guardian/ophan-tracker-js';
import { expect, test } from '@playwright/test';
import { createPuzzlePage } from '../../fixtures/manual/puzzlePage';
import { disableCMP } from '../lib/cmp';
import { loadPage } from '../lib/load-page';
import { ADDITIONAL_REQUEST_PATH } from '../lib/ophan';

test('tracks a direct game open, one finish and each in-game result action', async ({
	context,
	page,
}) => {
	await disableCMP(context);
	const puzzleDate = '2026-11-03';
	const id = `puzzles-and-games/trivia-and-quizzes/film-reveal/${puzzleDate}`;
	const gameUrl = 'https://moviegrid.io/guardian/archive?id=394';
	const events: ComponentEvent[] = [];
	await context.route('https://ophan.theguardian.com/**', async (route) => {
		const url = new URL(route.request().url());
		const event = url.searchParams.get('componentEvent');
		if (
			url.pathname === `/${ADDITIONAL_REQUEST_PATH}` &&
			event?.includes('puzzles-game-')
		) {
			events.push(JSON.parse(event) as ComponentEvent);
		}
		await route.fulfill({ status: 204 });
	});
	await context.route('**/puzzles-and-games/game/**', (route) =>
		route.fulfill({ json: { gameUrl, gameStatus: 'in-progress' } }),
	);
	await context.route('https://moviegrid.io/**', (route) =>
		route.fulfill({
			contentType: 'text/html',
			body: '<button>Play</button>',
		}),
	);
	await page.addInitScript(() => {
		Object.defineProperties(navigator, {
			canShare: { configurable: true, value: () => false },
			clipboard: {
				configurable: true,
				value: { writeText: () => Promise.resolve() },
			},
		});
	});
	await loadPage({
		page,
		path: `/PuzzlePage/https://www.theguardian.com/${id}`,
		overrides: {
			configOverrides: { edition: 'INT', ajaxUrl: '' },
			feFixture: createPuzzlePage('film-reveal', {
				id: `/${id}`,
				isAdFreeUser: true,
				instance: { title: 'Film reveal', puzzleDate, gameUrl },
			}),
		},
	});
	const frame = page.locator('iframe[title="Film reveal"]');
	await frame.scrollIntoViewIfNeeded();
	const game = frame.contentFrame().getByRole('button', { name: 'Play' });
	await expect(game).toBeVisible();
	const labels = [
		'puzzleTypeL1:quiz',
		'puzzleTypeL2:film_reveal',
		'puzzleTypeL3:film_reveal',
	];
	const expected = (name: string, action: string, extra: string[] = []) => ({
		component: {
			componentType: 'CONTAINER',
			id: `puzzles-game-${name}`,
			labels: [...labels, ...extra],
		},
		action,
		value: id,
	});
	await expect
		.poll(() => events)
		.toEqual([
			expected('open', 'VIEW', [
				'allowed_to_play:true',
				'state:resumed',
				'is_complete:false',
			]),
		]);

	// Post from a real cross-origin frame, including a duplicate and a malformed copy.
	await game.evaluate(() => {
		const puzzle = 'film_reveal';
		const results = {
			puzzle,
			share_text: 'Private results',
			share_url: 'https://guardian.go.link/1oRLv',
		};
		parent.postMessage({ puzzle, event: 'start_game' }, '*');
		// A single correct film followed by an end signal does not prove a solved grid.
		parent.postMessage(
			{ puzzle, event: 'input', correct_guess: true },
			'*',
		);
		parent.postMessage({ puzzle, event: 'end_game' }, '*');
		parent.postMessage({ puzzle, event: 'end_game' }, '*');
		parent.postMessage({ puzzle, event: 'copy_game' }, '*');
		parent.postMessage({ ...results, event: 'copy_game' }, '*');
		parent.postMessage({ ...results, event: 'share_game' }, '*');
	});
	await expect.poll(() => events).toHaveLength(4);
	expect(events).toEqual(
		expect.arrayContaining([
			expected('complete', 'DETECT'),
			expected('copy', 'CLICK'),
			expected('share', 'CLICK'),
		]),
	);
});
