import { css } from '@emotion/react';
import {
	from,
	headlineMedium20,
	space,
	textSans14,
	textSansBold15,
} from '@guardian/source/foundations';
import { SvgNewsletterFilled } from '@guardian/source/react-components';
import sanitize from 'sanitize-html';
import { generateImageURL } from '../lib/image';
import { palette as themePalette } from '../palette';

export type NewsletterSignupCardProps = {
	name: string;
	frequency: string;
	description: string;
	illustrationSquare?: string;
	children?: React.ReactNode;
	heading?: string;
	isSignedIn?: boolean | 'Pending';
	isModal?: boolean;
};

/**
 * The side padding is a variable so a host can tighten it (the Puzzles pages
 * use 8px); `innerDividerStyles` bleeds by the same amount.
 */
const containerStyles = css`
	clear: left;
	background-color: ${themePalette('--newsletter-card-background')};
	padding: ${space[2]}px var(--newsletter-card-inline-padding, ${space[3]}px)
		${space[4]}px;
`;

const dividerStyles = css`
	clear: left;
	border: none;
	border-top: 1px solid ${themePalette('--newsletter-card-divider')};
	margin: ${space[2]}px 0;
`;

const headerStyles = css`
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	align-items: flex-start;
	gap: ${space[2]}px;
	margin-bottom: ${space[1]}px;
`;

const titleAndMetaStyles = css`
	display: flex;
	flex-direction: column;
`;

const titleStyles = css`
	${headlineMedium20};
	margin-bottom: ${space[1]}px;
	color: ${themePalette('--newsletter-card-title')};
`;

const frequencyTagStyles = css`
	display: flex;
	align-items: center;
	gap: 6px;
	color: ${themePalette('--newsletter-card-frequency-tag')};
	${textSansBold15};
	margin-bottom: ${space[2]}px;
`;

const frequencyTextStyles = css`
	display: flex;
	flex-wrap: wrap;
	column-gap: ${space[1]}px;
`;

const frequencyLabelStyles = css`
	white-space: nowrap;
`;

const badgeStyles = css`
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	width: 24px;
	height: 24px;
	border-radius: 50%;
	background-color: ${themePalette('--newsletter-card-badge-background')};

	svg {
		fill: ${themePalette('--newsletter-card-badge-icon')};
		height: 18px;
		width: 18px;
	}
`;

const innerDividerStyles = css`
	border: none;
	border-top: 1px solid ${themePalette('--newsletter-card-divider')};
	margin: 0 calc(var(--newsletter-card-inline-padding, ${space[3]}px) * -1)
		${space[2]}px;
`;

const descriptionStyles = css`
	${textSans14};
	line-height: 1.15;
	clear: both;
	color: ${themePalette('--newsletter-card-description')};
`;

const illustrationStyles = css`
	flex-shrink: 0;
	width: 70px;
	height: 70px;
	border-radius: 50%;
	object-fit: cover;

	${from.mobileMedium} {
		width: 90px;
		height: 90px;
	}

	${from.tablet} {
		width: 100px;
		height: 100px;
	}
`;

// This is used to sanitize the HTML for the title
// and description to allow for custom styling in RRCP
const allowedHTMLTags = ['s', 'em', 'strong', 'a'];

const NewsletterSignupHeader = (
	props: Omit<NewsletterSignupCardProps, 'children'>,
) => (
	<>
		<div css={frequencyTagStyles}>
			<span css={badgeStyles}>
				<SvgNewsletterFilled />
			</span>
			<span css={frequencyTextStyles}>
				<span css={frequencyLabelStyles}>Free newsletter |</span>
				<span css={frequencyLabelStyles}>{props.frequency}</span>
			</span>
		</div>
		<hr css={innerDividerStyles} aria-hidden="true" />
		<div css={headerStyles}>
			<div css={titleAndMetaStyles}>
				<p
					css={titleStyles}
					dangerouslySetInnerHTML={{
						__html: sanitize(
							props.heading ?? `Sign up to ${props.name}`,
							{ allowedTags: allowedHTMLTags },
						),
					}}
				></p>
				<p
					css={descriptionStyles}
					dangerouslySetInnerHTML={{
						__html: sanitize(props.description, {
							allowedTags: allowedHTMLTags,
						}),
					}}
				></p>
			</div>
			{!!props.illustrationSquare && (
				<img
					css={illustrationStyles}
					src={generateImageURL({
						mainImage: props.illustrationSquare,
						imageWidth: 100,
						resolution: 'high',
						aspectRatio: '1:1',
					})}
					alt=""
					loading="lazy"
					decoding="async"
				/>
			)}
		</div>
	</>
);

export const NewsletterSignupCard = ({
	name,
	frequency,
	description,
	illustrationSquare,
	children,
	isSignedIn,
	heading,
	isModal = false,
}: NewsletterSignupCardProps) => {
	const content = (
		<aside css={containerStyles} aria-label="newsletter promotion">
			<NewsletterSignupHeader
				frequency={frequency}
				name={name}
				heading={heading}
				description={description}
				illustrationSquare={illustrationSquare}
				isSignedIn={isSignedIn}
			/>
			{children}
		</aside>
	);

	return (
		<>
			{!isModal && <hr css={dividerStyles} aria-hidden="true" />}
			{content}
		</>
	);
};
