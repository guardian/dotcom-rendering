import { css } from '@emotion/react';
import { visuallyHidden } from '@guardian/source/foundations';
import { useState } from 'react';
import { getZIndex } from '../lib/getZIndex';
import {
	clearSelection,
	useSelectedNewsletters,
} from '../lib/newslettersPageSelection';
import { trackClearAllNewsletters } from '../lib/newslettersPageSelectionTracking';
import { useConfig } from './ConfigContext';
import { NewslettersPageSignUpTraySelection } from './NewslettersPageSignUpTraySelection';
import { pluraliseNewsletters } from './NewslettersPageSignUpTrayShared';

const stickyStyles = css`
	position: sticky;
	bottom: 0;
	z-index: ${getZIndex('newslettersPageSignUpTray')};
`;

/** Moves focus once "Clear all" hides the tray, without scrolling */
const focusMainContent = () => {
	const main = document.getElementById('maincontent');
	if (!main) return;
	if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
	main.focus({ preventScroll: true });
};

/**
 * Sign-up tray for the redesigned All Newsletters page, shown while any
 * newsletters are selected. The live region is always rendered so
 * announcements aren't lost as the tray appears or disappears.
 */
export const NewslettersPageSignUpTray = () => {
	const selectedNewsletters = useSelectedNewsletters();
	const { renderingTarget } = useConfig();
	const [hasSelected, setHasSelected] = useState(false);

	const count = selectedNewsletters.length;

	// Set during render rather than in an effect, to avoid an extra render
	if (count > 0 && !hasSelected) setHasSelected(true);

	const announcement =
		count > 0
			? `${pluraliseNewsletters(count)} selected`
			: hasSelected
				? 'No newsletters selected'
				: '';

	const handleClearAll = () => {
		trackClearAllNewsletters({
			newslettersCleared: count,
			renderingTarget,
		});
		clearSelection();
		focusMainContent();
	};

	return (
		<>
			<div css={css(visuallyHidden)} role="status" aria-live="polite">
				{announcement}
			</div>
			{count > 0 && (
				<section css={stickyStyles} aria-label="Selected newsletters">
					<NewslettersPageSignUpTraySelection
						selectedNewsletters={selectedNewsletters}
						onClearAll={handleClearAll}
						// TODO: hand off to the email step of the tray (1.6)
					/>
				</section>
			)}
		</>
	);
};
