import { css } from '@emotion/react';
import { from } from '@guardian/source/foundations';
import { grid } from '../grid';

/**
 * The redesigned All Newsletters page lays its topic navigation and topic
 * sections out on the standard Guardian grid, which the Figma designs follow
 * at every breakpoint, so that their edges and side rules line up.
 */
export const newslettersPageGrid = {
	/** A grid container with the grid's side rules from tablet up */
	container: css`
		${grid.paddedContainer}
		${grid.outerRules()}
	`,

	/** Places an element across the full width of the grid's content */
	fullWidth: css`
		${grid.column.centre}
		min-width: 0;

		${from.desktop} {
			${grid.between('centre-column-start', 'right-column-end')}
		}

		${from.leftCol} {
			${grid.between('left-column-start', 'right-column-end')}
		}
	`,
};
