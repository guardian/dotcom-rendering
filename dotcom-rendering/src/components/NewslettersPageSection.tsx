import { css } from '@emotion/react';
import { from, space, textSansBold20 } from '@guardian/source/foundations';
import { center } from '../lib/center';
import { palette } from '../palette';

type Props = {
	title: string;
	children: React.ReactNode;
};

const layoutStyles = css`
	${center}
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	border-top: 1px solid ${palette('--newsletters-page-section-border')};
	padding: ${space[2]}px ${space[5]}px ${space[10]}px;

	${from.mobileLandscape} {
		padding-inline: 30px;
	}

	${from.phablet} {
		padding-bottom: ${space[6]}px;
	}

	${from.tablet} {
		border-inline: 1px solid ${palette('--article-border')};
	}

	${from.wide} {
		/* Match the page's 230px left column and 68px right rail. */
		grid-template-columns: 220px minmax(0, 1fr);
		column-gap: ${space[5]}px;
		padding-left: ${space[5]}px;
		padding-right: 98px;
	}
`;

const headingStyles = css`
	margin-bottom: ${space[3]}px;

	${from.phablet} {
		margin-bottom: ${space[5]}px;
	}

	${from.desktop} {
		margin-bottom: ${space[2]}px;
	}

	${from.wide} {
		margin-bottom: 0;
	}
`;

const contentStyles = css`
	min-width: 0;
	position: relative;

	${from.wide} {
		grid-column: 2;

		::before {
			content: '';
			position: absolute;
			top: 0;
			bottom: 0;
			left: -${space[5] / 2}px;
			width: 1px;
			background-color: ${palette('--newsletters-page-card-border')};
		}
	}
`;

export const NewslettersPageSection = ({ title, children }: Props) => (
	<section
		data-component="newsletters-page-topic"
		data-link-name={title || undefined}
		css={css`
			background-color: ${palette('--section-background')};
		`}
	>
		<div css={layoutStyles}>
			{title !== '' && (
				<div css={headingStyles}>
					<h2
						css={css`
							margin: 0;
							${textSansBold20};
							color: ${palette('--newsletters-page-header-text')};
							overflow-wrap: break-word;
						`}
					>
						{title}
					</h2>
				</div>
			)}
			<div css={contentStyles}>{children}</div>
		</div>
	</section>
);
