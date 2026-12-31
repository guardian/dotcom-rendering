import {
	getNewslettersPageRedesignAbTest,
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

describe('getNewslettersPageRedesignAbTest', () => {
	it.each([
		newslettersPageRedesignExperiment.control,
		newslettersPageRedesignExperiment.variant,
	])('gives the test name and group for readers in %s', (group) => {
		expect(
			getNewslettersPageRedesignAbTest({
				serverSideABTests: newslettersPageRedesignParticipation(group),
			}),
		).toEqual({ name: 'newsletters-page-redesign', variant: group });
	});

	it.each([
		{},
		{ 'some-other-test': 'variant' },
		newslettersPageRedesignParticipation('not-a-group'),
	])('is undefined for readers not in the test (%j)', (serverSideABTests) => {
		expect(
			getNewslettersPageRedesignAbTest({ serverSideABTests }),
		).toBeUndefined();
	});
});
