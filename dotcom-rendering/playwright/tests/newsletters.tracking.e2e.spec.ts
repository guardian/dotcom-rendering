import type { ComponentEvent } from '@guardian/ophan-tracker-js';
import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { AllNewslettersUK } from '../../fixtures/generated/fe-newsletters/AllNewslettersUK';
import { newslettersPageRedesignParticipation } from '../../src/lib/newslettersPageRedesignExperiment';
import { disableCMP } from '../lib/cmp';
import { loadPage } from '../lib/load-page';
import { ADDITIONAL_REQUEST_PATH, interceptOphanRequest } from '../lib/ophan';

const nextComponentEvent = async (
	page: Page,
	id: string,
	action: ComponentEvent['action'],
): Promise<ComponentEvent> => {
	const request = await interceptOphanRequest({
		page,
		path: ADDITIONAL_REQUEST_PATH,
		searchParamMatcher: (params) => {
			const event = JSON.parse(
				params.get('componentEvent') ?? 'null',
			) as ComponentEvent | null;
			return event?.component.id === id && event.action === action;
		},
	});
	return JSON.parse(
		new URL(request.url()).searchParams.get('componentEvent')!,
	) as ComponentEvent;
};

test.describe('Existing newsletters page tracking', () => {
	for (const group of ['control', undefined]) {
		test(`tracks card views and sign-ups with ${group ?? 'no assignment'}`, async ({
			context,
			page,
		}) => {
			await disableCMP(context);
			await page.route('**/email/many', async (route) =>
				route.fulfill({ json: {} }),
			);
			const cardSeen = nextComponentEvent(
				page,
				'DCR NewsletterCard morning-briefing',
				'VIEW',
			);
			await loadPage({
				page,
				path: '/EmailNewsletters/https://www.theguardian.com/email-newsletters',
				overrides: {
					feFixture: AllNewslettersUK,
					configOverrides: {
						serverSideABTests: group
							? newslettersPageRedesignParticipation(group)
							: {},
					},
					switchOverrides: { emailSignupRecaptcha: false },
				},
			});
			const abTest = group
				? { name: 'newsletters-page-redesign', variant: group }
				: undefined;
			const card = page.getByRole('article', {
				name: 'First Edition',
				exact: true,
			});
			await card.scrollIntoViewIfNeeded();
			expect((await cardSeen).abTest).toEqual(abTest);

			await expect(
				page.locator('gu-island[name="ManyNewsletterSignUp"]'),
			).toHaveAttribute('data-island-status', 'hydrated');
			await expect(
				page
					.locator('gu-island[name="CarouselForNewsletters"]')
					.filter({
						has: card,
					}),
			).toHaveAttribute('data-island-status', 'hydrated');
			await card.getByRole('button', { name: /^add / }).click();
			await page
				.getByLabel('Enter your email', { exact: true })
				.fill('reader@example.com');
			const submitted = nextComponentEvent(
				page,
				'ManyNewsletterSignUp',
				'CLICK',
			);
			const subscribed = nextComponentEvent(
				page,
				'ManyNewsletterSignUp',
				'SUBSCRIBE',
			);
			await page
				.getByRole('button', {
					name: 'Sign up for the newsletter you selected',
					exact: true,
				})
				.click();
			expect((await submitted).abTest).toEqual(abTest);
			expect((await subscribed).abTest).toEqual(abTest);
			await expect(
				page.getByText(
					'Please check your email to confirm your subscription',
				),
			).toBeVisible();
			await expect(
				page.getByRole('link', {
					name: 'Manage my newsletters',
					exact: true,
				}),
			).toHaveAttribute('data-link-name', 'manage-my-newsletters');
		});
	}
});
