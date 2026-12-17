import { css } from '@emotion/react';
import { space, textSans15 } from '@guardian/source/foundations';
import { Link, SvgChevronRightSingle } from '@guardian/source/react-components';
import { palette } from '../palette';

const linkContainerStyles = css`
	flex: 0 0 auto;
	white-space: nowrap;
`;
/* Figma: brand-coloured label with a 1px bottom rule 3px below, not a text underline. */
const linkStyles = css`
	display: inline-flex;
	align-items: center;
	gap: ${space[2]}px;
	padding-bottom: 3px;
	border-bottom: 1px solid ${palette('--newsletters-page-header-link')};
	color: ${palette('--newsletters-page-header-link')};
	text-decoration: none;
	/* Figma uses Text Sans 16px, which has no Source preset. */
	${textSans15}
	:hover {
		color: ${palette('--newsletters-page-header-link')};
		text-decoration: none;
	}
`;
type Props = {
	mmaUrl?: string;
};
export const NewslettersManageLink = ({ mmaUrl }: Props) => {
	if (!mmaUrl) return null;
	return (
		<div css={linkContainerStyles}>
			{/* Source Link is the standard interactive link component for this pattern. */}
			<Link
				href={`${mmaUrl}/email-prefs`}
				data-link-name="manage-my-newsletters"
				cssOverrides={linkStyles}
				icon={<SvgChevronRightSingle size="small" />}
				iconSide="right"
			>
				Manage my newsletters
			</Link>
		</div>
	);
};
