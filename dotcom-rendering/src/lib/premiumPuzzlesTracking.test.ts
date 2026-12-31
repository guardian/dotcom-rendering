import { buildPremiumPuzzlesModalEvent } from './premiumPuzzlesTracking';

describe('buildPremiumPuzzlesModalEvent', () => {
	it('builds the view of the modal', () => {
		expect(
			buildPremiumPuzzlesModalEvent({
				action: 'VIEW',
				intcmp: 'puzzles_crossword-quick',
			}),
		).toEqual({
			component: {
				componentType: 'ACQUISITIONS_OTHER',
				id: 'puzzles-premium-modal',
				campaignCode: 'puzzles_crossword-quick',
			},
			action: 'VIEW',
		});
	});

	it.each(['subscribe', 'archive', 'sign-in'] as const)(
		'builds the click of the %s link',
		(link) => {
			expect(
				buildPremiumPuzzlesModalEvent({
					action: 'CLICK',
					intcmp: 'puzzles_other',
					link,
				}),
			).toEqual({
				component: {
					componentType: 'ACQUISITIONS_OTHER',
					id: `puzzles-premium-modal-${link}`,
					campaignCode: 'puzzles_other',
				},
				action: 'CLICK',
			});
		},
	);

	it('has no campaign code when none is given', () => {
		const { component } = buildPremiumPuzzlesModalEvent({ action: 'VIEW' });

		expect(component).not.toHaveProperty('campaignCode');
	});
});
