import { css } from '@emotion/react';
import {
	from,
	headlineMedium20,
	headlineMedium34,
	palette,
	space,
} from '@guardian/source/foundations';
import { Link, SvgChevronRightSingle } from '@guardian/source/react-components';
import type { EditionId } from '../lib/edition';
import { Section } from './Section';

export interface NewslettersListProps {
	mmaUrl?: string;
	newsletterCount: number;
	editionId: EditionId;
}

// To align the heading content with the carousel below
// from desktop
const contentWrapperStyle = css`
	${from.leftCol} {
		padding-left: 10px;
	}
`;

const headlineStyle = css`
	display: inline-flex;
	flex-direction: row;
	justify-content: flex-start;
	align-items: center;
	padding: 1px ${space[1]}px;
	border: 1px dashed ${palette.neutral[7]};
	margin-bottom: ${space[2]}px;
	margin-top: ${space[2]}px;
	${headlineMedium34}
`;

const subtitleStyle = css`
	${headlineMedium20}
`;

const manageLinkContainer = css`
	display: flex;
	justify-content: flex-start;
	margin-top: ${space[2]}px;
	margin-bottom: ${space[2]}px;

	${from.leftCol} {
		margin-top: 0;
		justify-content: flex-end;
	}
`;

export const NewslettersPageHeading = ({
	mmaUrl,
	newsletterCount,
	editionId,
}: NewslettersListProps) => {
	return (
		<Section
			element="header"
			padSides={true}
			stretchRight={true}
			verticalMargins={false}
			leftColSize="wide"
			padContent={false}
		>
			<div css={contentWrapperStyle}>
				<h1 css={headlineStyle}>
					<span>Newsletters</span>
				</h1>
				<p css={subtitleStyle}>
					{editionId !== 'AU' && (
						<>
							Choose from {newsletterCount} available
							newsletters.{' '}
						</>
					)}
					The best Guardian journalism, free to your inbox
				</p>

				{!!mmaUrl && (
					<div css={manageLinkContainer}>
						<Link
							href={`${mmaUrl}/email-prefs`}
							icon={<SvgChevronRightSingle size="small" />}
							iconSide="right"
							data-link-name="manage-my-newsletters"
						>
							Manage my newsletters
						</Link>
					</div>
				)}
			</div>
		</Section>
	);
};
