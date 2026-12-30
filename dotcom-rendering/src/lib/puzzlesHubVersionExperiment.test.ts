import {
	isPuzzlesHubV3Enabled,
	puzzlesHubV3Experiment,
	puzzlesHubV3Participation,
} from './puzzlesHubVersionExperiment';

const v3On = puzzlesHubV3Participation(puzzlesHubV3Experiment.variant);
const v3Off = puzzlesHubV3Participation(puzzlesHubV3Experiment.control);

describe('isPuzzlesHubV3Enabled', () => {
	it('is true in the v3 variant', () => {
		expect(isPuzzlesHubV3Enabled({ serverSideABTests: v3On })).toBe(true);
	});

	it.each([{}, v3Off])(
		'is false outside the v3 variant (%j)',
		(serverSideABTests) => {
			expect(isPuzzlesHubV3Enabled({ serverSideABTests })).toBe(false);
		},
	);
});
