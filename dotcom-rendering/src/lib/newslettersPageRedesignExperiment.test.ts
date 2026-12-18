import {
	isNewslettersPageRedesignEnabled,
	newslettersPageRedesignExperiment,
	newslettersPageRedesignParticipation,
} from './newslettersPageRedesignExperiment';

describe('newslettersPageRedesignExperiment', () => {
	it('uses the test name analytics filters on', () => {
		expect(newslettersPageRedesignExperiment.name).toBe(
			'newsletters-page-redesign',
		);
	});
});

describe('isNewslettersPageRedesignEnabled', () => {
	it('is true in the variant', () => {
		expect(
			isNewslettersPageRedesignEnabled({
				serverSideABTests: newslettersPageRedesignParticipation(
					newslettersPageRedesignExperiment.variant,
				),
			}),
		).toBe(true);
	});

	it.each([
		{},
		newslettersPageRedesignParticipation(
			newslettersPageRedesignExperiment.control,
		),
		{ 'some-other-test': 'variant' },
	])('is false outside the variant (%j)', (serverSideABTests) => {
		expect(isNewslettersPageRedesignEnabled({ serverSideABTests })).toBe(
			false,
		);
	});
});
