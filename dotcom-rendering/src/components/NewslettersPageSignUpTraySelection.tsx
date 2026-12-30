import { css } from '@emotion/react';
import { from, space, textSans14 } from '@guardian/source/foundations';
import type { ThemeLink } from '@guardian/source/react-components';
import { Button, ButtonLink } from '@guardian/source/react-components';
import { center } from '../lib/center';
import type { SelectedNewsletter } from '../lib/newslettersPageSelection';
import { palette } from '../palette';
import {
	mobileEdgeInset,
	pluraliseNewsletters,
	SelectedNewslettersSummary,
	trayButtonTheme,
	TrayLogo,
	trayStyles,
	wideLeftInset,
} from './NewslettersPageSignUpTrayShared';

type Props = {
	selectedNewsletters: readonly SelectedNewsletter[];
	onClearAll: () => void;
	onContinue?: () => void;
};

/**
 * Two rows on mobile, with the actions on the right from 660px (phablet).
 * On wide screens Continue follows the fixed-width summary instead.
 */
const trayContentStyles = css`
	${center}
	box-sizing: border-box;
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto;
	grid-template-areas:
		'summary clear'
		'continue continue';

	${from.phablet} {
		grid-template-columns: minmax(0, 1fr) auto auto;
		grid-template-areas: 'summary continue clear';
		align-items: start;
		min-height: 67px;
		padding: 0 ${space[5]}px;
	}

	${from.leftCol} {
		grid-template-columns: auto auto minmax(0, 1fr) auto auto;
		grid-template-areas: 'logo divider summary continue clear';
		min-height: 82px;
	}

	${from.wide} {
		grid-template-columns: auto auto auto auto minmax(0, 1fr);
		padding-left: ${wideLeftInset}px;
	}
`;

const summaryStyles = css`
	grid-area: summary;
	display: flex;
	align-items: center;
	gap: ${space[2]}px;
	min-width: 0;
	padding: ${space[3]}px ${space[3]}px ${space[3]}px ${mobileEdgeInset}px;
	border-bottom: 1px solid ${palette('--newsletters-page-tray-divider')};

	${from.phablet} {
		/* Centres the summary on the 44px button beside it */
		min-height: 44px;
		box-sizing: content-box;
		padding: ${space[3]}px 0;
		border-bottom: none;
	}

	${from.leftCol} {
		padding: ${space[4]}px 0 0;
	}

	${from.wide} {
		/* Keeps "Continue" in place as the count changes */
		width: 300px;
	}
`;

const clearAllStyles = css`
	grid-area: clear;
	display: flex;
	align-items: center;
	padding: ${space[3]}px ${mobileEdgeInset}px ${space[3]}px 0;
	border-bottom: 1px solid ${palette('--newsletters-page-tray-divider')};

	${from.phablet} {
		min-height: 44px;
		padding: ${space[3]}px 0 ${space[3]}px ${space[4]}px;
		border-bottom: none;
	}

	${from.leftCol} {
		/* Sits at the top of the row, level with the logo */
		justify-self: end;
		min-height: 0;
		padding: ${space[4]}px 0 0 ${space[4]}px;
	}

	${from.wide} {
		padding-left: 0;
	}
`;

const clearAllButtonStyles = css`
	${textSans14};
	white-space: nowrap;
`;

const clearAllTheme: Partial<ThemeLink> = {
	textPrimary: palette('--newsletters-page-tray-link'),
	textPrimaryHover: palette('--newsletters-page-tray-link'),
};

const continueStyles = css`
	grid-area: continue;
	padding: ${space[3]}px ${mobileEdgeInset}px ${space[5]}px;

	${from.phablet} {
		padding: ${space[3]}px 0;
	}

	${from.leftCol} {
		padding: ${space[4]}px 0 0;
	}

	${from.wide} {
		padding-left: ${space[5]}px;
	}
`;

const continueButtonStyles = css`
	width: 100%;
	justify-content: center;

	${from.phablet} {
		width: 260px;
	}
`;

/** Lets the tray move focus back to "Continue" when the form collapses */
export const CONTINUE_FOCUS_TARGET = 'continue';

/**
 * The sign-up tray's "Select newsletters" state. Presentational only;
 * `NewslettersPageSignUpTray.island` connects it to the selection.
 */
export const NewslettersPageSignUpTraySelection = ({
	selectedNewsletters,
	onClearAll,
	onContinue,
}: Props) => {
	const count = selectedNewsletters.length;

	return (
		<div css={trayStyles} data-component="newsletters-page-sign-up-tray">
			<div css={trayContentStyles}>
				<TrayLogo breakpoint="leftCol" />
				<div css={summaryStyles}>
					<SelectedNewslettersSummary
						selectedNewsletters={selectedNewsletters}
					/>
				</div>
				<div css={continueStyles}>
					<Button
						type="button"
						priority="primary"
						theme={trayButtonTheme}
						cssOverrides={continueButtonStyles}
						onClick={onContinue}
						data-tray-focus={CONTINUE_FOCUS_TARGET}
					>
						Continue with {pluraliseNewsletters(count)}
					</Button>
				</div>
				<div css={clearAllStyles}>
					<ButtonLink
						type="button"
						priority="primary"
						theme={clearAllTheme}
						cssOverrides={clearAllButtonStyles}
						onClick={onClearAll}
					>
						Clear all
					</ButtonLink>
				</div>
			</div>
		</div>
	);
};
