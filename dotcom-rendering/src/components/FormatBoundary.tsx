import { css } from '@emotion/react';
import { useEffect, useState } from 'react';
import type { ArticleFormat } from '../lib/articleFormat';
import { paletteDeclarations } from '../paletteDeclarations';
import { useConfig } from './ConfigContext';

type Props = {
	format: ArticleFormat;
	children: React.ReactNode;
};

/** @see https://developer.mozilla.org/en-US/docs/Web/CSS/display-box#contents */
const displayContents = css`
	display: contents;
`;

/**
 * Used to create a set of palette colours for a different format
 * to that of the :root element
 */
export const FormatBoundary = ({ format, children }: Props) => {
	const { darkModeAvailable, forceDark } = useConfig();

	const [isStorybook, setIsStorybook] = useState(false);
	useEffect(() => {
		if (!('STORIES' in window)) {
			return;
		}
		setIsStorybook(true);
	}, []);

	return (
		<div
			data-format-theme={format.theme}
			data-format-design={format.design}
			data-format-display={format.display}
			css={[
				displayContents,
				/**
				 * When the page is forced to dark, the dark palette is the
				 * default here too, so this boundary doesn't override the
				 * dark palette set on :root with a light one.
				 */
				paletteDeclarations(format, forceDark ? 'dark' : 'light'),
				darkModeAvailable &&
					!forceDark &&
					css`
						@media (prefers-color-scheme: dark) {
							${paletteDeclarations(format, 'dark')}
						}
					`,
				isStorybook &&
					css`
						[data-color-scheme='light'] & {
							${paletteDeclarations(format, 'light')}
						}

						[data-color-scheme='dark'] & {
							${paletteDeclarations(format, 'dark')}
						}
					`,
			]}
		>
			{children}
		</div>
	);
};
