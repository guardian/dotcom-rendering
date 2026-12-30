import { css, type SerializedStyles } from '@emotion/react';
import {
	focusHalo,
	palette as sourcePalette,
} from '@guardian/source/foundations';
import { paletteDeclarations } from '../paletteDeclarations';
import { rootAdStyles } from './adStyles';
import { type ArticleFormat, isHostedContentDesign } from './articleFormat';
import { hostedContentStyleOverrides } from './hostedContentStyles';

/**
 * Global styles for pages:
 * - colour-scheme aware palette declarations
 * - `:focus` halo styles
 * - `::selection` styles
 */
export const rootStyles = (
	format: ArticleFormat,
	darkModeAvailable: boolean,
	/** For hosted content only */
	hostedAccentColour?: string,
	/**
	 * Always use the dark palette, ignoring `darkModeAvailable` and the
	 * reader's / device's colour scheme preference.
	 */
	forceDark = false,
): SerializedStyles => css`
	:root {
		/* Light palette is the default, unless this page is forced to dark */
		${paletteDeclarations(format, forceDark ? 'dark' : 'light')}
		body {
			color: ${forceDark
				? sourcePalette.neutral[86]
				: sourcePalette.neutral[7]};
			${forceDark ? 'background: transparent;' : ''}
		}
		/* Indicate whether UI can adapt https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme */
		color-scheme: ${forceDark
			? 'dark'
			: darkModeAvailable
				? 'light dark'
				: 'light'};
		/* Dark palette only if supported. Not needed when forced, as the dark palette is already the default. */
		${darkModeAvailable && !forceDark
			? css`
					@media (prefers-color-scheme: dark) {
						:root:not([data-color-scheme='light']) {
							${paletteDeclarations(format, 'dark')}
							body {
								color: ${sourcePalette.neutral[86]};
								background: transparent;
							}
						}
					}
				`
			: ''}

		${isHostedContentDesign(format.design)
			? hostedContentStyleOverrides(darkModeAvailable, hostedAccentColour)
			: ''}
	}

	/* Crude but effective mechanism. Specific components may need to improve on this behaviour. */
	/* The not(.src...) selector is to work with Source's FocusStyleManager. */
	*:focus {
		${focusHalo}
	}
	::selection {
		background: ${sourcePalette.brandAlt[400]};
		color: ${sourcePalette.neutral[7]};
	}

	/**
	* Hide scroll depth markers when printing as these are absolutely positioned
	* based on the initial content height. These will still be present in the
	* document at their original location when printing, even if other page
	* elements have been hidden, leading to blank pages being produced.
	*/
	@media print {
		.scroll-depth-marker {
			display: none;
		}
	}

	${rootAdStyles}
`;
