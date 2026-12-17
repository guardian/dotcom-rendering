import type { ConfigType } from '../types/config';

export const puzzlesHubV3Experiment = {
	name: 'puzzles-new-hub-v3',
	variant: 'variant',
	control: 'control',
} as const;

type PuzzlesVersionExperimentConfig = Pick<ConfigType, 'serverSideABTests'>;

/** Premium puzzles access control. Always on in local development. */
export const isPuzzlesHubV3Enabled = (
	config: PuzzlesVersionExperimentConfig,
): boolean =>
	config.serverSideABTests[puzzlesHubV3Experiment.name] ===
		puzzlesHubV3Experiment.variant ||
	process.env.NODE_ENV === 'development';

export const puzzlesHubV3Participation = (
	group: string,
): Record<string, string> => ({
	[puzzlesHubV3Experiment.name]: group,
});

export const maxiCrosswordExperiment = {
	name: 'puzzles-crosswords-maxi',
	variant: 'variant',
	control: 'control',
} as const;

/** Maxi crossword. Independent of every other test. Always on in local development. */
export const isMaxiCrosswordEnabled = (
	config: PuzzlesVersionExperimentConfig,
): boolean =>
	config.serverSideABTests[maxiCrosswordExperiment.name] ===
		maxiCrosswordExperiment.variant ||
	process.env.NODE_ENV === 'development';
