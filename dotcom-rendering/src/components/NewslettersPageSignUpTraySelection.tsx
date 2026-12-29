import { css } from '@emotion/react';
import {
	from,
	space,
	textSans12,
	textSans14,
	textSansBold14,
} from '@guardian/source/foundations';
import type { ThemeButton, ThemeLink } from '@guardian/source/react-components';
import {
	Button,
	ButtonLink,
	SvgGuardianLogo,
	SvgNewsletterFilled,
} from '@guardian/source/react-components';
import { center } from '../lib/center';
import { generateImageURL } from '../lib/image';
import type { SelectedNewsletter } from '../lib/newslettersPageSelection';
import { palette } from '../palette';

type Props = {
	selectedNewsletters: readonly SelectedNewsletter[];
	onClearAll: () => void;
	onContinue?: () => void;
};

/** Thumbnails shown before the rest are summarised in a `+N` pill */
const maxThumbnails = 2;

const thumbnailSize = 38;
const thumbnailBorder = 2;
/** Each thumbnail overlaps the one before by 6px */
const thumbnailOverlap = 6;
/** The `+N` pill is smaller than a thumbnail and overlaps it by 7px */
const countPillWidth = 34;
const countPillHeight = 26;
const countPillOverlap = 7;

export const pluraliseNewsletters = (count: number): string =>
	`${count} newsletter${count === 1 ? '' : 's'}`;

/** The background and top border run the full width of the viewport */
const trayStyles = css`
	width: 100%;
	background-color: ${palette('--newsletters-page-tray-background')};
	border-top: 1px solid ${palette('--newsletters-page-tray-border')};
	/* Keeps the button clear of the home indicator on notched phones */
	padding-bottom: env(safe-area-inset-bottom);
`;

/**
 * The content follows the page grid (740/980/1140/1300), like the header.
 *
 * Mobile: two rows. The thumbnails, count and "Clear all" sit above a
 * full-width "Continue" button.
 *
 * From desktop: a single 83px row (82px plus the border) with the Guardian
 * logo, a divider, the thumbnails and count, the "Continue" button and
 * "Clear all" on the right.
 */
const trayContentStyles = css`
	${center}
	box-sizing: border-box;
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto;
	grid-template-areas:
		'summary clear'
		'continue continue';

	${from.desktop} {
		grid-template-columns: auto auto auto auto minmax(0, 1fr);
		grid-template-areas: 'logo divider summary continue clear';
		align-items: start;
		height: 82px;
		padding: 0 ${space[5]}px;
	}

	${from.wide} {
		/* The logo's inset in the Figma design; not a Source spacing token. */
		padding-left: 104px;
	}
`;

const logoStyles = css`
	display: none;

	${from.desktop} {
		grid-area: logo;
		display: block;
		padding-top: ${space[4]}px;
		/* Removes the gap below the inline SVG */
		line-height: 0;

		/* Set in CSS, as the logo's fill attribute can't use a custom property */
		svg {
			fill: ${palette('--newsletters-page-tray-logo')};
		}
	}
`;

const dividerStyles = css`
	display: none;

	${from.desktop} {
		grid-area: divider;
		display: block;
		align-self: stretch;
		width: 1px;
		/* 20px before the rule and 18px from it to the summary, less its 1px width (Figma); 17px is not a Source spacing token. */
		margin: 0 17px 0 ${space[5]}px;
		background-color: ${palette('--newsletters-page-tray-divider')};
	}
`;

/** The top row on mobile has a rule below it, across both cells */
const mobileRowRuleStyles = css`
	border-bottom: 1px solid ${palette('--newsletters-page-tray-divider')};

	${from.desktop} {
		border-bottom: none;
	}
`;

const summaryStyles = css`
	grid-area: summary;
	display: flex;
	align-items: center;
	gap: ${space[2]}px;
	min-width: 0;
	padding: ${space[3]}px ${space[3]}px ${space[3]}px 10px;

	${from.desktop} {
		/* A fixed width keeps the "Continue" button in place as the count changes */
		width: 300px;
		/* Centres the summary on the 44px button beside it */
		min-height: 44px;
		box-sizing: content-box;
		padding: ${space[4]}px 0 0;
	}
`;

const thumbnailsStyles = css`
	display: flex;
	flex: 0 0 auto;
	align-items: center;
	margin: 0;
	padding: 0;
	list-style: none;
`;

const thumbnailStyles = css`
	box-sizing: border-box;
	display: flex;
	align-items: center;
	justify-content: center;
	width: ${thumbnailSize}px;
	height: ${thumbnailSize}px;
	border: ${thumbnailBorder}px solid
		${palette('--newsletters-page-tray-background')};
	border-radius: 50%;
	overflow: hidden;

	:not(:first-child) {
		margin-left: -${thumbnailOverlap}px;
	}
`;

const thumbnailImageStyles = css`
	display: block;
	width: 100%;
	height: 100%;
	object-fit: cover;
`;

const thumbnailFallbackStyles = css`
	background-color: ${palette(
		'--newsletters-page-card-image-fallback-background',
	)};
	svg {
		width: 60%;
		height: 60%;
		fill: ${palette('--newsletters-page-card-image-fallback-icon')};
	}
`;

const countPillStyles = css`
	${textSans12};
	box-sizing: border-box;
	display: flex;
	align-items: center;
	justify-content: center;
	min-width: ${countPillWidth}px;
	height: ${countPillHeight}px;
	margin-left: -${countPillOverlap}px;
	padding: 0 ${space[1]}px;
	border: ${thumbnailBorder}px solid
		${palette('--newsletters-page-tray-background')};
	border-radius: ${countPillHeight / 2}px;
	letter-spacing: 0.07em;
	background-color: ${palette(
		'--newsletters-page-tray-count-pill-background',
	)};
	color: ${palette('--newsletters-page-tray-count-pill-text')};
`;

const countStyles = css`
	${textSans14};
	flex: 1 1 auto;
	min-width: 0;
	margin: 0;
	color: ${palette('--newsletters-page-tray-text')};

	strong {
		${textSansBold14};
	}
`;

const clearAllStyles = css`
	grid-area: clear;
	display: flex;
	align-items: center;
	padding: ${space[3]}px 10px ${space[3]}px 0;

	${from.desktop} {
		/* Sits at the top of the row, level with the logo */
		justify-self: end;
		padding: ${space[4]}px 0 0;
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
	padding: ${space[3]}px 10px ${space[5]}px;

	${from.desktop} {
		padding: ${space[4]}px 0 0 ${space[5]}px;
	}
`;

const continueButtonStyles = css`
	width: 100%;
	justify-content: center;

	${from.desktop} {
		width: auto;
	}
`;

const continueButtonTheme: Partial<ThemeButton> = {
	backgroundPrimary: palette('--newsletters-page-tray-button-background'),
	backgroundPrimaryHover: palette('--newsletters-page-tray-button-hover'),
	textPrimary: palette('--newsletters-page-tray-button-text'),
};

const Thumbnail = ({ illustrationSquare }: SelectedNewsletter) =>
	illustrationSquare !== undefined && illustrationSquare !== '' ? (
		<li css={thumbnailStyles}>
			<img
				css={thumbnailImageStyles}
				src={generateImageURL({
					mainImage: illustrationSquare,
					imageWidth: thumbnailSize,
					resolution: 'high',
					aspectRatio: '1:1',
				})}
				alt=""
				decoding="async"
			/>
		</li>
	) : (
		<li css={[thumbnailStyles, thumbnailFallbackStyles]}>
			<SvgNewsletterFilled />
		</li>
	);

/**
 * The sign-up tray in its "Select newsletters" state: a summary of the
 * newsletters the reader has selected, with buttons to continue to sign up
 * or clear the selection.
 *
 * It is purely presentational. `NewslettersPageSignUpTray.island` positions
 * it and connects it to the page's selection.
 */
export const NewslettersPageSignUpTraySelection = ({
	selectedNewsletters,
	onClearAll,
	onContinue,
}: Props) => {
	const count = selectedNewsletters.length;
	const thumbnails = selectedNewsletters.slice(0, maxThumbnails);
	const remaining = count - thumbnails.length;

	return (
		<div css={trayStyles} data-component="newsletters-page-sign-up-tray">
			<div css={trayContentStyles}>
				<div css={logoStyles} aria-hidden="true">
					<SvgGuardianLogo width={118} />
				</div>
				<div css={dividerStyles} aria-hidden="true" />
				<div css={[summaryStyles, mobileRowRuleStyles]}>
					{/* The count below already says how many are selected */}
					<ul css={thumbnailsStyles} aria-hidden="true">
						{thumbnails.map((newsletter) => (
							<Thumbnail
								key={newsletter.identityName}
								{...newsletter}
							/>
						))}
						{remaining > 0 && (
							<li css={countPillStyles}>+{remaining}</li>
						)}
					</ul>
					<p css={countStyles}>
						<strong>{pluraliseNewsletters(count)}</strong> selected
					</p>
				</div>
				<div css={continueStyles}>
					<Button
						type="button"
						priority="primary"
						theme={continueButtonTheme}
						cssOverrides={continueButtonStyles}
						onClick={onContinue}
					>
						Continue with {pluraliseNewsletters(count)}
					</Button>
				</div>
				<div css={[clearAllStyles, mobileRowRuleStyles]}>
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
