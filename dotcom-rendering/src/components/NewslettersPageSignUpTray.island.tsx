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
import {
	NewslettersPageSignUpTraySelection,
	pluraliseNewsletters,
} from './NewslettersPageSignUpTraySelection';

const stickyStyles = css`
	position: sticky;
	bottom: 0;
	z-index: ${getZIndex('newslettersPageSignUpTray')};
`;

/**
 * Moves focus somewhere sensible once "Clear all" has hidden the tray,
 * without scrolling the page away from where the reader was.
 */
const focusMainContent = () => {
	const main = document.getElementById('maincontent');
	if (!main) return;
	if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
	main.focus({ preventScroll: true });
};

/**
 * Sign-up tray for the redesigned All Newsletters page.
 *
 * Sticks to the bottom of the viewport as soon as a newsletter is selected,
 * and hidden again when the selection is empty.
 *
 * Changes to the selection are announced to screen reader users in a polite
 * live region, which is always rendered so that announcements aren't lost
 * when the tray appears or disappears.
 */
export const NewslettersPageSignUpTray = () => {
	const selectedNewsletters = useSelectedNewsletters();
	const { renderingTarget } = useConfig();
	const [hasSelected, setHasSelected] = useState(false);

	const count = selectedNewsletters.length;

	// Adjusting state while rendering, rather than in an effect, avoids an
	// extra render. It only ever flips once, from false to true.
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
