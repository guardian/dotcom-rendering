import { css } from '@emotion/react';
import { palette, space } from '@guardian/source/foundations';
import { Link, SvgChevronRightSingle } from '@guardian/source/react-components';
import { useIsSignedIn } from '../lib/useAuthStatus';

const linkContainerStyles = css`
	flex: 0 0 auto;
	white-space: nowrap;
	a {
		color: ${palette.neutral[7]};
		text-decoration: underline;
	}
`;
const linkStyles = css`
	display: inline-flex;
	align-items: center;
	gap: ${space[1]}px;
`;
type Props = {
	idUrl?: string;
	mmaUrl?: string;
	canonicalUrl: string;
};
export const NewslettersManageLink = ({
	idUrl,
	mmaUrl,
	canonicalUrl,
}: Props) => {
	const isSignedIn = useIsSignedIn();
	const signInUrl =
		idUrl !== undefined && idUrl !== ''
			? `${idUrl}/signin?returnUrl=${encodeURIComponent(canonicalUrl)}&INTCMP=DOTCOM_NEWHEADER_SIGNIN`
			: '/email-prefs';
	// Do not route an unverified reader to the management page. Pending
	// and signed-out states both use the sign-in URL until auth resolves.
	const href =
		isSignedIn === true && mmaUrl !== undefined && mmaUrl !== ''
			? `${mmaUrl}/email-prefs`
			: signInUrl;
	return (
		<div css={linkContainerStyles}>
			{/* Source Link is the standard interactive link component for this pattern. */}
			<Link
				href={href}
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
