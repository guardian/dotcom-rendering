import { css } from '@emotion/react';
import {
	from,
	headlineMedium20,
	height,
	space,
	textSans15,
	until,
	width,
} from '@guardian/source/foundations';
import type { ThemeButton } from '@guardian/source/react-components';
import {
	Button,
	SvgNewsletterFilled,
	SvgPlus,
} from '@guardian/source/react-components';
import { generateImageURL } from '../lib/image';
import { palette } from '../palette';

/**
 * - `featured`: larger image, always shown beside the text.
 * - `regular`: smaller image; from desktop it sits above the text so the card
 *   fits a narrow grid column.
 */
export type NewslettersPageCardVariant = 'featured' | 'regular';

type Props = {
	name: string;
	frequency: string;
	description: string;
	illustrationSquare?: string;
	variant?: NewslettersPageCardVariant;
	onSignUpClick?: React.MouseEventHandler<HTMLButtonElement>;
};

/**
 * On mobile, Figma separates stacked cards with a top rule and an 8px gap.
 * `height: 100%` lets the card fill its grid/flex cell so that cards in the
 * same row share a height, with the sign-up button anchored bottom right.
 */
const wrapperStyles = css`
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	height: 100%;
	min-width: 0;

	${until.desktop} {
		border-top: 1px solid ${palette('--newsletters-page-card-border')};
		padding-top: ${space[2]}px;
	}
`;

const cardStyles = css`
	box-sizing: border-box;
	display: flex;
	flex: 1 1 auto;
	flex-direction: column;
	gap: ${space[2]}px;
	padding: ${space[2]}px ${space[2]}px ${space[3]}px;
	background-color: ${palette('--newsletters-page-card-background')};
`;

const contentStyles = (variant: NewslettersPageCardVariant) => css`
	display: flex;
	align-items: flex-start;
	gap: ${space[2]}px;
	${variant === 'regular' &&
	css`
		${from.desktop} {
			flex-direction: column-reverse;
			align-items: stretch;
			gap: ${space[1]}px;
		}
	`}
`;

const textStyles = css`
	flex: 1 1 0;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: ${space[2]}px;
	overflow-wrap: anywhere;
`;

const frequencyAndTitleStyles = css`
	display: flex;
	flex-direction: column;
	/* Figma uses a 2px gap; not a Source spacing token. */
	gap: 2px;
`;

const frequencyStyles = css`
	margin: 0;
	${textSans15};
	color: ${palette('--newsletters-page-card-frequency')};
`;

const titleStyles = css`
	margin: 0;
	${headlineMedium20};
	color: ${palette('--newsletters-page-card-title')};
`;

const descriptionStyles = css`
	margin: 0;
	${textSans15};
	color: ${palette('--newsletters-page-card-description')};
`;

const imageSizeStyles = (variant: NewslettersPageCardVariant) => css`
	flex: 0 0 auto;
	border-radius: 50%;
	overflow: hidden;
	${variant === 'featured'
		? css`
				width: 90px;
				height: 90px;
				${from.desktop} {
					width: 100px;
					height: 100px;
				}
			`
		: css`
				width: 70px;
				height: 70px;
				${from.desktop} {
					align-self: flex-end;
				}
			`}
`;

const imageStyles = css`
	display: block;
	object-fit: cover;
`;

/** Shown when a newsletter has no square illustration. */
const imageFallbackStyles = css`
	display: flex;
	align-items: center;
	justify-content: center;
	background-color: ${palette(
		'--newsletters-page-card-image-fallback-background',
	)};
	svg {
		width: 50%;
		height: 50%;
		fill: ${palette('--newsletters-page-card-image-fallback-icon')};
	}
`;

const buttonRowStyles = css`
	display: flex;
	justify-content: flex-end;
	margin-top: auto;
`;

const buttonTheme: Partial<ThemeButton> = {
	textTertiary: palette('--newsletters-page-card-button'),
	borderTertiary: palette('--newsletters-page-card-button'),
	backgroundTertiaryHover: palette('--newsletters-page-card-button-hover'),
};

/**
 * Figma uses a smaller button only for desktop regular cards. This mirrors
 * Source's `size="small"` Button styles, because the `size` prop cannot vary
 * by breakpoint. `.src-button-space` is Source's spacer between icon and label.
 *
 * TODO: replace with `size={{ mobile: 'default', desktop: 'small' }}` once
 * `@guardian/source` includes https://github.com/guardian/csnx/pull/2596
 * (expected in 14.1.0; dotcom-rendering is on 12.2.1).
 */
const buttonSizeStyles = (variant: NewslettersPageCardVariant) =>
	variant === 'regular'
		? css`
				${from.desktop} {
					height: ${height.ctaSmall}px;
					min-height: ${height.ctaSmall}px;
					padding: 0 ${space[4]}px;

					svg {
						width: ${width.iconSmall}px;
					}

					.src-button-space {
						width: ${space[2]}px;
					}
				}
			`
		: undefined;

const imageWidth = (variant: NewslettersPageCardVariant) =>
	variant === 'featured' ? 100 : 70;

export const NewslettersPageCard = ({
	name,
	frequency,
	description,
	illustrationSquare,
	variant = 'regular',
	onSignUpClick,
}: Props) => (
	<article css={wrapperStyles}>
		<div css={cardStyles}>
			<div css={contentStyles(variant)}>
				<div css={textStyles}>
					<div css={frequencyAndTitleStyles}>
						<p css={frequencyStyles}>{frequency}</p>
						<h3 css={titleStyles}>{name}</h3>
					</div>
					<p css={descriptionStyles}>{description}</p>
				</div>
				{illustrationSquare !== undefined &&
				illustrationSquare !== '' ? (
					<img
						css={[imageSizeStyles(variant), imageStyles]}
						src={generateImageURL({
							mainImage: illustrationSquare,
							imageWidth: imageWidth(variant),
							resolution: 'high',
							aspectRatio: '1:1',
						})}
						alt=""
						loading="lazy"
						decoding="async"
					/>
				) : (
					<span
						css={[imageSizeStyles(variant), imageFallbackStyles]}
						aria-hidden="true"
					>
						<SvgNewsletterFilled />
					</span>
				)}
			</div>
			<div css={buttonRowStyles}>
				<Button
					type="button"
					priority="tertiary"
					icon={<SvgPlus />}
					iconSide="left"
					theme={buttonTheme}
					cssOverrides={buttonSizeStyles(variant)}
					aria-label={`Sign up to ${name}`}
					onClick={onSignUpClick}
				>
					Sign up
				</Button>
			</div>
		</div>
	</article>
);
