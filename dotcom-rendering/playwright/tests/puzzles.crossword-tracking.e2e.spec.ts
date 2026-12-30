import { once } from 'node:events';
import { createServer } from 'node:http';
import type { ComponentEvent } from '@guardian/ophan-tracker-js';
import { test as base, expect } from '@playwright/test';
import { Standard } from '../../fixtures/generated/fe-articles/Standard';
import { quickCrossword } from '../../fixtures/manual/editionsCrossword';
import { disableCMP } from '../lib/cmp';
import { waitForIsland } from '../lib/islands';
import { loadPage } from '../lib/load-page';
import { ADDITIONAL_REQUEST_PATH } from '../lib/ophan';

const gameId = 'crosswords/quick/17599';

// Ophan uses fetch with keepalive. Listen for delivery on the server because
// a request sent during pagehide can outlive Playwright's page routes.
const test = base.extend<{ events: ComponentEvent[] }>({
	events: async ({ page }, run) => {
		const events: ComponentEvent[] = [];
		const receiver = createServer((request, response) => {
			const url = new URL(request.url ?? '/', 'http://localhost');
			const event = url.searchParams.get('componentEvent');
			if (
				url.pathname === `/${ADDITIONAL_REQUEST_PATH}` &&
				event?.includes('puzzles-')
			) {
				events.push(JSON.parse(event) as ComponentEvent);
			}
			response.writeHead(204).end();
		});
		receiver.listen(0, '127.0.0.1');
		await once(receiver, 'listening');
		try {
			const address = receiver.address();
			if (!address || typeof address === 'string') {
				throw new Error('Missing Ophan test server port');
			}
			await page.addInitScript((host) => {
				Object.assign(window, { ophanRemoteHost: host });
			}, `http://127.0.0.1:${address.port}`);
			await run(events);
		} finally {
			receiver.close();
		}
	},
});

test('tracks a crossword visit, explicit controls and a single solve across reloads', async ({
	context,
	events,
	page,
}) => {
	await disableCMP(context);
	const matching = (id: string) =>
		events.filter((event) => event.component.id === `puzzles-${id}`);
	const visit = async () => {
		await loadPage({
			page,
			path: `/Article/https://www.theguardian.com/${gameId}`,
			overrides: {
				configOverrides: { edition: 'INT' },
				feFixture: {
					...Standard,
					blocks: [],
					format: {
						design: 'CrosswordDesign',
						theme: 'LifestylePillar',
						display: 'StandardDisplay',
					},
					crossword: {
						...quickCrossword,
						id: gameId,
						crosswordType: 'quick',
					},
					pageId: gameId,
					isAdFreeUser: true,
					isCommentable: false,
				},
			},
		});
		await waitForIsland(page, 'CrosswordComponent');
	};
	await visit();
	await expect.poll(() => matching('game-open')).toHaveLength(1);
	const firstCell = page.getByTestId(`cell-test-id-0-0-${gameId}`);
	await page.locator('[data-entry-id="1-across"]').first().click();
	await firstCell.click();
	await firstCell.press('ArrowRight');
	await page.keyboard.press('A');
	const hub = new URL('/puzzles-and-games', page.url()).href;
	await page.route(hub, (route) =>
		route.fulfill({ contentType: 'text/html', body: '<h1>Puzzles</h1>' }),
	);
	await page.goto(hub);
	await expect.poll(() => matching('game-pause')).toHaveLength(1);
	expect(matching('game-pause')[0]).toMatchObject({
		value: gameId,
		component: {
			labels: expect.arrayContaining([
				'filled_cells:1',
				'completed_clues:0',
				'is_complete:false',
			]),
		},
	});
	expect(matching('crossword-select-clue')).toHaveLength(1);
	expect(matching('crossword-select-cell')).toHaveLength(2);
	expect(matching('crossword-select-cell')[1]).toMatchObject({
		action: 'CLICK',
		value: gameId,
		component: {
			labels: expect.arrayContaining([
				'clue_id:1-across',
				'x:1',
				'y:0',
				'direction:across',
			]),
		},
	});
	await visit();
	await expect.poll(() => matching('game-open')).toHaveLength(2);
	expect(matching('game-open')[1]?.component.labels).toContain(
		'filled_cells:1',
	);
	await firstCell.click();
	await page.getByTestId('reveal-this').press('Enter');
	await expect.poll(() => matching('game-complete')).toHaveLength(1);
	await expect.poll(() => matching('crossword-reveal-clue')).toHaveLength(1);
	expect(matching('crossword-reveal-clue')[0]?.component.labels).toContain(
		'clue_id:1-across',
	);
	expect(matching('game-complete')[0]).toMatchObject({
		action: 'DETECT',
		value: gameId,
		component: {
			labels: expect.arrayContaining([
				'filled_cells:6',
				'completed_clues:1',
				'is_complete:true',
			]),
		},
	});
	await visit();
	await expect.poll(() => matching('game-open')).toHaveLength(3);
	expect(matching('game-open')[2]?.component.labels).toContain(
		'is_complete:true',
	);
	expect(matching('game-complete')).toHaveLength(1);
	expect(matching('game-pause')).toHaveLength(1);
});
