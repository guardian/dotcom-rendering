import { css, type SerializedStyles } from '@emotion/react';
import {
	from,
	palette,
	space,
	textSans12,
	textSansBold12,
} from '@guardian/source/foundations';
import { getOphanComponents } from '../lib/labs';
import { puzzlesContainerStyles } from '../lib/puzzlesContainerStyles';
import { enhanceBranding } from '../model/enhanceCommercialProperties';
import type { Branding } from '../types/branding';

// Sits in the clear bottom-left area of the sponsored header artwork.
const overlayStyles = css`
	position: absolute;
	right: 0;
	bottom: 0;
	left: 0;
	color: ${palette.neutral[7]};
`;

// Borders are hidden but kept so the text lines up with the directory titles.
const alignedStyles = css`
	${puzzlesContainerStyles};
	padding-right: 10px;
	padding-left: 10px;
	${from.mobileMedium} {
		padding-right: 20px;
		padding-left: 20px;
	}
	${from.desktop} {
		border-color: transparent;
	}
`;

const lockupStyles = css`
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 7px;
	padding-bottom: 15px;
	white-space: nowrap;
	${from.desktop} {
		flex-direction: row;
		align-items: center;
		padding-bottom: ${space[5]}px;
	}
`;

const labelStyles = css`
	${textSansBold12};
`;

const logoStyles = css`
	display: block;
	width: auto;
	height: auto;
	max-width: 100px;
	max-height: 40px;
	object-fit: contain;
	object-position: left;
`;

const aboutStyles = css`
	min-height: 35px;
	padding-top: ${space[2]}px;
	padding-bottom: ${space[2]}px;
	text-align: right;
	${from.wide} {
		padding-right: 100px;
	}
`;

const learnMoreStyles = css`
	${textSans12};
	color: var(--puzzles-text-colour, ${palette.neutral[7]});
	text-decoration: underline;
`;

// Right of the title and centred below leftCol; left-aligned under the title from leftCol.
const containerLockupStyles = css`
	display: flex;
	flex-direction: column;
	flex-shrink: 0;
	align-items: center;
	gap: ${space[1]}px;
	text-align: center;
	white-space: nowrap;
	color: var(--puzzles-text-colour, ${palette.neutral[7]});
	${from.leftCol} {
		align-items: flex-start;
		margin-top: ${space[3]}px;
		text-align: left;
	}
`;

// Always stacked and left-aligned under the archive page title.
const archiveLockupStyles = css`
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: ${space[1]}px;
	padding-top: ${space[3]}px;
	white-space: nowrap;
	color: var(--puzzles-text-colour, ${palette.neutral[7]});
`;

// Sized by the logo's own dimensions, as in article "Supported by" branding.
const containerLogoStyles = css`
	display: block;
	max-width: 100%;
	height: auto;
`;

const logoLinkStyles = css`
	text-decoration: none;
`;

type Props = { branding: Branding };

const LearnMoreLink = ({ branding }: Props) =>
	branding.aboutThisLink.length > 0 ? (
		<a css={learnMoreStyles} href={branding.aboutThisLink}>
			Learn more
		</a>
	) : null;

const SponsorLogoLink = ({
	branding,
	imageStyles,
}: Props & { imageStyles: SerializedStyles }) => {
	const { ophanComponentName, ophanComponentLink } = getOphanComponents({
		branding,
		locationPrefix: 'front-container',
	});
	return (
		<a
			css={logoLinkStyles}
			href={branding.logo.link}
			rel="nofollow"
			aria-label={`Visit the ${branding.sponsorName} website`}
			data-sponsor={branding.sponsorName.toLowerCase()}
			data-component={ophanComponentName}
			data-link-name={ophanComponentLink}
		>
			<img
				css={imageStyles}
				src={branding.logo.src}
				alt={branding.sponsorName}
				width={branding.logo.dimensions.width}
				height={branding.logo.dimensions.height}
			/>
		</a>
	);
};

export const PuzzlesBranding = ({ branding }: Props) => (
	<div
		css={overlayStyles}
		data-component="puzzles-branding"
		data-print-layout="hide"
	>
		<div css={[alignedStyles, lockupStyles]}>
			<span css={labelStyles}>{branding.logo.label}</span>
			<SponsorLogoLink branding={branding} imageStyles={logoStyles} />
		</div>
	</div>
);

export const PuzzlesBrandingAboutLink = ({ branding }: Props) => (
	<div css={[alignedStyles, aboutStyles]} data-print-layout="hide">
		<LearnMoreLink branding={branding} />
	</div>
);

export const PuzzlesContainerBranding = ({ branding }: Props) => (
	<div css={containerLockupStyles} data-print-layout="hide">
		<span css={labelStyles}>{branding.logo.label}</span>
		<SponsorLogoLink
			branding={enhanceBranding(branding)}
			imageStyles={containerLogoStyles}
		/>
		<LearnMoreLink branding={branding} />
	</div>
);

export const PuzzlesArchiveBranding = ({ branding }: Props) => (
	<div css={archiveLockupStyles} data-print-layout="hide">
		<span css={labelStyles}>{branding.logo.label}</span>
		<SponsorLogoLink
			branding={enhanceBranding(branding)}
			imageStyles={containerLogoStyles}
		/>
		<LearnMoreLink branding={branding} />
	</div>
);
