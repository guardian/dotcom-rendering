import { css } from '@emotion/react';
import {
	from,
	headlineLight17,
	headlineMedium34,
	headlineMedium42,
	space,
} from '@guardian/source/foundations';
import { SvgNewsletterFilled } from '@guardian/source/react-components';
import { center } from '../lib/center';
import { palette } from '../palette';
import { NewslettersManageLink } from './NewslettersManageLink';
/**
 * The banner follows the page grid (740/980/1140/1300) rather than bleeding
 * to the viewport edge, and has left, right and bottom borders from phablet
 * up, as in the Figma designs.
 *
 * It draws its own bottom rule rather than relying on whatever comes next, so
 * that a block can go between it and the topic navigation (e.g. the planned
 * Featured section, which also draws its own bottom rule) without changing
 * the header.
 */
const bannerStyles = css`
	${center}
	box-sizing: border-box;
	background: ${palette('--newsletters-page-header-background')};
	/* Figma uses a 10px edge inset on small mobiles; not a Source spacing token. */
	padding: ${space[10]}px 10px;
	${from.phablet} {
		padding: ${space[10]}px ${space[5]}px;
		border: 1px solid ${palette('--newsletters-page-header-border')};
		border-top: none;
	}
`;
const titleRowStyles = css`
	display: flex;
	align-items: center;
	/* Figma uses a 10px gap between badge and title; not a Source spacing token. */
	gap: 10px;
`;
const badgeStyles = css`
	/* TODO: if Source adds a circular icon badge component, replace this badge shell. */
	display: inline-flex;
	flex: 0 0 38px;
	width: 38px;
	height: 38px;
	align-items: center;
	justify-content: center;
	border-radius: 50%;
	background: ${palette('--newsletters-page-header-badge-background')};
	color: ${palette('--newsletters-page-header-badge-icon')};
	svg {
		width: 23px;
		height: 23px;
		fill: currentColor;
	}
	${from.desktop} {
		flex-basis: 42px;
		width: 42px;
		height: 42px;
	}
`;
const titleStyles = css`
	margin: 0;
	color: ${palette('--newsletters-page-header-text')};
	${headlineMedium34}
	${from.desktop} {
		${headlineMedium42}
	}
`;
const bottomRowStyles = css`
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: ${space[3]}px;
	margin-top: ${space[3]}px;
	${from.desktop} {
		flex-direction: row;
		align-items: flex-end;
		justify-content: space-between;
		margin-top: ${space[2]}px;
	}
`;
const introStyles = css`
	margin: 0;
	color: ${palette('--newsletters-page-header-text')};
	/* Figma uses Guardian Headline Regular 17px, which has no Source preset. */
	${headlineLight17}
`;
type Props = {
	newsletterCount: number;
	mmaUrl?: string;
};
export const NewslettersPageHeader = ({ newsletterCount, mmaUrl }: Props) => (
	<header>
		<div css={bannerStyles}>
			<div css={titleRowStyles}>
				<span css={badgeStyles} aria-hidden="true">
					<SvgNewsletterFilled />
				</span>
				<h1 css={titleStyles}>Newsletters</h1>
			</div>
			<div css={bottomRowStyles}>
				<p css={introStyles}>
					Choose from {newsletterCount} available newsletters. The
					best Guardian journalism, free to your inbox.
				</p>
				<NewslettersManageLink mmaUrl={mmaUrl} />
			</div>
		</div>
	</header>
);
