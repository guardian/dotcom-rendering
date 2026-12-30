import { css } from '@emotion/react';
import {
	from,
	headlineMedium20,
	space,
	textSans15,
} from '@guardian/source/foundations';
import type { ThemeButton } from '@guardian/source/react-components';
import {
	Button,
	SvgCheckmark,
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
	isSelected?: boolean;
	isSelectDisabled?: boolean;
	onSelectClick?: React.MouseEventHandler<HTMLButtonElement>;
};

/**
 * `height: 100%` lets the card fill its grid/flex cell so that cards in the
 * same row share a height, with the sign-up button anchored bottom right.
 */
const wrapperStyles = css`
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	height: 100%;
	min-width: 0;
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

/**
 * Text and image sit side by side with a 12px gap. Desktop regular cards stack
 * the image above the text with a 4px gap.
 *
 * The image comes after the text in the DOM so that the text is read first,
 * so `column-reverse` is used to display the image above the text.
 */
const contentStyles = (variant: NewslettersPageCardVariant) => css`
	display: flex;
	align-items: flex-start;
	gap: ${space[3]}px;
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
	overflow-wrap: break-word;
`;

const frequencyAndTitleStyles = css`
	display: flex;
	flex-direction: column;
	gap: ${space[0]}px;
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

/**
 * Image diameters in px. `base` applies below desktop; `desktop` applies from
 * the desktop breakpoint and is also the width requested from the image CDN.
 */
const imageSize = {
	featured: { base: 90, desktop: 100 },
	regular: { base: 70, desktop: 70 },
} as const;

/**
 * When the image sits beside the text, there is 12px below it so that
 * short copy still leaves room above the sign-up button. Desktop regular cards
 * have no space below the image.
 */
const imageSizeStyles = (variant: NewslettersPageCardVariant) => css`
	flex: 0 0 auto;
	border-radius: 50%;
	overflow: hidden;
	margin-bottom: ${space[3]}px;
	width: ${imageSize[variant].base}px;
	height: ${imageSize[variant].base}px;
	${from.desktop} {
		width: ${imageSize[variant].desktop}px;
		height: ${imageSize[variant].desktop}px;
		${variant === 'regular' &&
		css`
			align-self: flex-end;
			margin-bottom: 0;
		`}
	}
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

	/* While a sign-up request is in flight */
	button[aria-disabled='true'] {
		cursor: progress;
	}
`;

const unselectedButtonTheme: Partial<ThemeButton> = {
	textTertiary: palette('--newsletters-page-card-button'),
	borderTertiary: palette('--newsletters-page-card-button'),
	backgroundTertiaryHover: palette('--newsletters-page-card-button-hover'),
};

const selectedButtonTheme: Partial<ThemeButton> = {
	textTertiary: palette('--newsletters-page-card-button-selected-icon'),
	backgroundTertiary: palette(
		'--newsletters-page-card-button-selected-background',
	),
	borderTertiary: palette(
		'--newsletters-page-card-button-selected-background',
	),
	backgroundTertiaryHover: palette(
		'--newsletters-page-card-button-selected-hover',
	),
};

export const NewslettersPageCard = ({
	name,
	frequency,
	description,
	illustrationSquare,
	variant = 'regular',
	isSelected = false,
	isSelectDisabled = false,
	onSelectClick,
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
							imageWidth: imageSize[variant].desktop,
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
				{/* The hidden label gives the icon-only button its name */}
				<Button
					type="button"
					priority="tertiary"
					icon={isSelected ? <SvgCheckmark /> : <SvgPlus />}
					hideLabel={true}
					theme={
						isSelected ? selectedButtonTheme : unselectedButtonTheme
					}
					aria-pressed={isSelected}
					aria-disabled={isSelectDisabled}
					onClick={isSelectDisabled ? undefined : onSelectClick}
				>
					{isSelected ? `${name} selected` : `Sign up to ${name}`}
				</Button>
			</div>
		</div>
	</article>
);
