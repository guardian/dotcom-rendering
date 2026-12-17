import { css, type SerializedStyles } from '@emotion/react';
import { palette } from '@guardian/source/foundations';
import {
	getPuzzleGroupPalette,
	type PuzzleGroupKey,
} from './puzzleGroupPalette';

/**
 * The tick on a played day in dark mode (Utility / success 700 in the design).
 * It is not in `@guardian/source`'s palette yet.
 */
const successTick = '#99E5BA';

/**
 * Shared colours for the Puzzles hub and archive pages. Dark-mode overrides
 * are emitted only when the experiment makes dark mode available, matching
 * the gating used by the global page palette.
 *
 * When a `group` is given (the archive pages), the page also takes that
 * group's colours: `--puzzles-primary` (chips, titles, setter),
 * `--puzzles-on-primary` (text on a filled chip), `--puzzles-tint` (card
 * background) and `--puzzles-hover` (chip hover fill).
 */
export const puzzlesPageTheme = (
	darkModeAvailable: boolean,
	group?: PuzzleGroupKey,
): SerializedStyles => {
	const groupPalette = group ? getPuzzleGroupPalette(group) : undefined;

	return css`
		--puzzles-page-background: ${palette.neutral[100]};
		--puzzles-header-background: ${palette.opinion[800]};
		--puzzles-headline-colour: ${palette.neutral[7]};
		--puzzles-text-colour: ${palette.neutral[7]};
		--puzzles-supporting-text-colour: ${palette.neutral[46]};
		--puzzles-border-colour: ${palette.neutral[86]};

		${groupPalette &&
		css`
			--puzzles-primary: ${groupPalette.primary};
			--puzzles-on-primary: ${palette.neutral[100]};
			--puzzles-tint: ${groupPalette.tint};
			--puzzles-hover: ${groupPalette.tint};
		`}

		background: var(--puzzles-page-background);
		color: var(--puzzles-text-colour);

		${darkModeAvailable &&
		css`
			@media (prefers-color-scheme: dark) {
				html:not([data-color-scheme='light']) & {
					--puzzles-page-background: ${palette.neutral[10]};
					--puzzles-header-background: ${palette.neutral[20]};
					--puzzles-card-background: ${palette.neutral[20]};
					--puzzles-card-cadence-colour: ${palette.neutral[97]};
					--puzzles-card-headline-colour: ${palette.neutral[97]};
					--puzzles-card-text-colour: ${palette.neutral[86]};
					--puzzles-maxi-headline-colour: ${getPuzzleGroupPalette(
						'crosswords',
					).accent};
					--puzzles-maxi-card-radius: 8px;
					--puzzles-maxi-played-background: ${palette.success[500]};
					--puzzles-maxi-played-check: ${palette.neutral[20]};
					--puzzles-headline-colour: ${palette.neutral[97]};
					--puzzles-text-colour: ${palette.neutral[86]};
					--puzzles-supporting-text-colour: ${palette.neutral[86]};
					--puzzles-border-colour: ${palette.neutral[46]};
					--puzzles-unavailable-day-border: ${palette.neutral[20]};
					--puzzles-unavailable-day-text: ${palette.neutral[60]};
					--puzzles-available-day-background: ${palette.sport[300]};
					--puzzles-supporter-exclusive-icon-background: ${palette
						.neutral[38]};
					--puzzles-supporter-exclusive-lock: ${palette.neutral[86]};
					--puzzles-supporter-exclusive-day-number: ${palette
						.neutral[73]};
					--puzzles-completed-day-background: ${palette.success[300]};
					--puzzles-completed-day-icon: ${successTick};
					--puzzles-in-progress-day-background: ${palette
						.opinion[100]};
					${groupPalette &&
					css`
						--puzzles-primary: ${groupPalette.accent};
						--puzzles-on-primary: ${palette.neutral[7]};
						--puzzles-hover: ${palette.neutral[20]};
						--puzzles-card-headline-colour: ${groupPalette.accent};
					`}
				}
			}
		`}
	`;
};

/**
 * The palette variables `puzzleAccentStyles` sets. Together they cover every
 * variable that depends on the page theme and is used by the Puzzles & games
 * pages (see `puzzlesThemeCoverage.test.tsx`, which fails when one is missing).
 */
const accentVariables = [
	'--share-button',
	'--series-title-text',
	'--article-section-link-text',
	'--byline-anchor',
	'--byline-hover',
	'--discussion-primary-button-background',
	'--discussion-button-background-hover',
] as const;

/** Themed in light mode only, they are already neutral in dark mode. */
const lightOnlyVariables = ['--byline', '--sign-in-link'] as const;

export const puzzleAccentVariables: readonly string[] = [
	...accentVariables,
	...lightOnlyVariables,
];

const declare = (names: readonly string[], colour: string) =>
	names.map((name) => `${name}: ${colour};`).join('\n');

/**
 * Sets only the accent colour of the words and buttons the article palette
 * takes from the page theme (series and section links, setter, share and
 * print buttons, sign in link and comment buttons), to the group's colour.
 * Leaves the theme, backgrounds and lines alone. The setter and the sign in
 * link keep their neutral theme colours in dark mode.
 */
export const puzzleAccentStyles = (
	group: PuzzleGroupKey,
	darkModeAvailable: boolean,
): SerializedStyles => {
	const { primary, accent } = getPuzzleGroupPalette(group);

	return css`
		${declare(accentVariables, primary)}
		${declare(lightOnlyVariables, primary)}

		${darkModeAvailable &&
		css`
			@media (prefers-color-scheme: dark) {
				html:not([data-color-scheme='light']) & {
					${declare(accentVariables, accent)}
					--byline: ${palette.neutral[60]};
					--sign-in-link: ${palette.neutral[100]};
				}
			}
		`}
	`;
};
