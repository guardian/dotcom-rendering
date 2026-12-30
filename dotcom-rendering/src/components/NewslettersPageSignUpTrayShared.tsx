import { css } from '@emotion/react';
import {
	focusHalo,
	from,
	space,
	textSans12,
	textSans14,
	textSansBold14,
} from '@guardian/source/foundations';
import type { ThemeButton } from '@guardian/source/react-components';
import {
	SvgGuardianLogo,
	SvgNewsletterFilled,
} from '@guardian/source/react-components';
import type { ReactNode } from 'react';
import { generateImageURL } from '../lib/image';
import type { SelectedNewsletter } from '../lib/newslettersPageSelection';
import { palette } from '../palette';

/** Shared styles and components for the sign-up tray's states. */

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

/** Aligns with the newsletter cards on mobile. */
export const mobileEdgeInset = 10;

/** Aligns with the page content on wide screens. */
export const wideLeftInset = 104;

const iconButtonSize = 36;
const iconSize = 18;

export const pluraliseNewsletters = (count: number): string =>
	`${count} newsletter${count === 1 ? '' : 's'}`;

/** The background and top border run the full width of the viewport */
export const trayStyles = css`
	width: 100%;
	background-color: ${palette('--newsletters-page-tray-background')};
	border-top: 1px solid ${palette('--newsletters-page-tray-border')};
	/* Keeps the buttons clear of the home indicator on notched phones */
	padding-bottom: env(safe-area-inset-bottom);
`;

/** The primary buttons in the tray */
export const trayButtonTheme: Partial<ThemeButton> = {
	backgroundPrimary: palette('--newsletters-page-tray-button-background'),
	backgroundPrimaryHover: palette('--newsletters-page-tray-button-hover'),
	textPrimary: palette('--newsletters-page-tray-button-text'),
};

type LogoBreakpoint = 'desktop' | 'leftCol';

const logoStyles = (breakpoint: LogoBreakpoint, topInset: number) => css`
	display: none;

	${from[breakpoint]} {
		grid-area: logo;
		display: block;
		padding-top: ${topInset}px;
		/* Removes the gap below the inline SVG */
		line-height: 0;

		/* The fill attribute can't use a custom property */
		svg {
			fill: ${palette('--newsletters-page-tray-logo')};
		}
	}
`;

const dividerStyles = (breakpoint: LogoBreakpoint) => css`
	display: none;

	${from[breakpoint]} {
		grid-area: divider;
		display: block;
		align-self: stretch;
		width: 1px;
		margin: ${breakpoint === 'leftCol'
			? `${space[4]}px ${space[5]}px 0`
			: `0 ${space[4]}px 0 ${space[5]}px`};
		background-color: ${palette('--newsletters-page-tray-divider')};
	}
`;

/** Uses the parent grid's `logo` and `divider` areas. */
export const TrayLogo = ({
	breakpoint = 'desktop',
	width = 118,
	topInset = space[4],
}: {
	breakpoint?: LogoBreakpoint;
	width?: number;
	topInset?: number;
}) => (
	<>
		<div css={logoStyles(breakpoint, topInset)} aria-hidden="true">
			<SvgGuardianLogo width={width} />
		</div>
		<div css={dividerStyles(breakpoint)} aria-hidden="true" />
	</>
);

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

/** Selected newsletter thumbnails and count. */
export const SelectedNewslettersSummary = ({
	selectedNewsletters,
}: {
	selectedNewsletters: readonly SelectedNewsletter[];
}) => {
	const count = selectedNewsletters.length;
	const thumbnails = selectedNewsletters.slice(0, maxThumbnails);
	const remaining = count - thumbnails.length;

	return (
		<>
			{/* The count below already says how many are selected */}
			<ul css={thumbnailsStyles} aria-hidden="true">
				{thumbnails.map((newsletter) => (
					<Thumbnail key={newsletter.identityName} {...newsletter} />
				))}
				{remaining > 0 && <li css={countPillStyles}>+{remaining}</li>}
			</ul>
			<p css={countStyles}>
				<strong>{pluraliseNewsletters(count)}</strong> selected
			</p>
		</>
	);
};

const iconButtonStyles = css`
	box-sizing: border-box;
	display: inline-flex;
	flex: 0 0 auto;
	align-items: center;
	justify-content: center;
	width: ${iconButtonSize}px;
	height: ${iconButtonSize}px;
	margin: 0;
	padding: 0;
	border: none;
	border-radius: 50%;
	background-color: ${palette(
		'--newsletters-page-tray-icon-button-background',
	)};
	cursor: pointer;

	svg {
		width: ${iconSize}px;
		height: ${iconSize}px;
		fill: ${palette('--newsletters-page-tray-icon')};
	}

	:hover {
		background-color: ${palette(
			'--newsletters-page-tray-icon-button-hover',
		)};
	}

	:focus {
		${focusHalo};
	}

	:disabled {
		cursor: not-allowed;
		opacity: 0.5;
	}
`;

/** A round button with an icon and an accessible name */
export const TrayIconButton = ({
	label,
	icon,
	onClick,
	disabled,
}: {
	label: string;
	icon: ReactNode;
	onClick: () => void;
	disabled?: boolean;
}) => (
	<button
		type="button"
		css={iconButtonStyles}
		aria-label={label}
		onClick={onClick}
		disabled={disabled}
	>
		{icon}
	</button>
);
