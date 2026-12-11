import { css } from '@emotion/react';
import {
	from,
	headlineMedium34,
	headlineMedium42,
	palette,
	space,
	textEgyptian17,
} from '@guardian/source/foundations';
import { SvgNewsletterFilled } from '@guardian/source/react-components';
import { Island } from './Island';
import { NewslettersManageLink } from './NewslettersManageLink.island';

const headerStyles = css`
	width: 100%;
	/* Source neutral.86 (#dcdcdc) matches the Figma header surface. */
	background: ${palette.neutral[86]};
`;
const contentStyles = css`
	box-sizing: border-box;
	max-width: 1300px;
	min-height: 208px;
	margin: 0 auto;
	/* Figma uses 10px side padding at mobile widths; Source space[2] is 12px,
	   so this small edge inset is intentionally not a Source spacing token yet. */
	padding: ${space[10]}px 10px ${space[8]}px;
	${from.tablet} {
		min-height: 188px;
		padding: ${space[10]}px ${space[5]}px ${space[6]}px;
	}
	${from.desktop} {
		min-height: 158px;
		padding: ${space[10]}px ${space[5]}px;
	}
`;
const titleRowStyles = css`
	display: flex;
	align-items: center;
	gap: ${space[3]}px;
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
	background: ${palette.brand[400]};
	color: ${palette.neutral[100]};
	svg {
		width: 23px;
		height: 23px;
		fill: currentColor;
	}
	${from.tablet} {
		flex-basis: 42px;
		width: 42px;
		height: 42px;
	}
`;
const titleStyles = css`
	margin: 0;
	color: ${palette.neutral[7]};
	/* Source headlineMedium34 approximates the 39px mobile Figma title. */
	${headlineMedium34}
	${from.tablet} {
		/* Figma uses the 42px Guardian Headline Medium style. */
		${headlineMedium42}
	}
`;
const bottomRowStyles = css`
	display: flex;
	flex-direction: column;
	gap: ${space[3]}px;
	margin-top: ${space[2]}px;
	${from.tablet} {
		flex-direction: row;
		align-items: flex-end;
		justify-content: space-between;
		margin-top: ${space[3]}px;
	}
`;
const introStyles = css`
	margin: 0;
	color: ${palette.neutral[7]};
	${textEgyptian17}
`;
type Props = {
	newsletterCount: number;
	idUrl?: string;
	mmaUrl?: string;
	canonicalUrl: string;
};
export const NewslettersPageHeader = ({
	newsletterCount,
	idUrl,
	mmaUrl,
	canonicalUrl,
}: Props) => (
	<header css={headerStyles}>
		<div css={contentStyles}>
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
				<Island priority="feature" defer={{ until: 'idle' }}>
					<NewslettersManageLink
						idUrl={idUrl}
						mmaUrl={mmaUrl}
						canonicalUrl={canonicalUrl}
					/>
				</Island>
			</div>
		</div>
	</header>
);
