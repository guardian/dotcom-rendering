import {
	isMaxiCrosswordEnabled,
	isPuzzlesHubV3Enabled,
	maxiCrosswordExperiment,
	puzzlesHubV3Experiment,
	puzzlesHubV3Participation,
} from './puzzlesHubVersionExperiment';

const v3On = puzzlesHubV3Participation(puzzlesHubV3Experiment.variant);
const v3Off = puzzlesHubV3Participation(puzzlesHubV3Experiment.control);
const maxiOn = {
	[maxiCrosswordExperiment.name]: maxiCrosswordExperiment.variant,
};
const maxiOff = {
	[maxiCrosswordExperiment.name]: maxiCrosswordExperiment.control,
};

describe('isPuzzlesHubV3Enabled', () => {
	it('is true in the v3 variant', () => {
		expect(isPuzzlesHubV3Enabled({ serverSideABTests: v3On })).toBe(true);
	});

	it.each([{}, v3Off, maxiOn])(
		'is false outside the v3 variant (%j)',
		(serverSideABTests) => {
			expect(isPuzzlesHubV3Enabled({ serverSideABTests })).toBe(false);
		},
	);
});

describe('isMaxiCrosswordEnabled', () => {
	it.each([maxiOn, { ...v3Off, ...maxiOn }, { ...v3On, ...maxiOn }])(
		'is true in the Maxi variant, whatever other tests say (%j)',
		(serverSideABTests) => {
			expect(isMaxiCrosswordEnabled({ serverSideABTests })).toBe(true);
		},
	);

	it.each([{}, v3On, maxiOff, { ...v3On, ...maxiOff }])(
		'is false outside the Maxi variant (%j)',
		(serverSideABTests) => {
			expect(isMaxiCrosswordEnabled({ serverSideABTests })).toBe(false);
		},
	);
});
