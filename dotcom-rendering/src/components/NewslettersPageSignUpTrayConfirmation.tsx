import { css } from '@emotion/react';
import {
	from,
	space,
	textSans17,
	textSansBold17,
} from '@guardian/source/foundations';
import { SvgCross, SvgTickRound } from '@guardian/source/react-components';
import { center } from '../lib/center';
import { palette } from '../palette';
import {
	mobileEdgeInset,
	TrayIconButton,
	TrayLogo,
	trayStyles,
	wideLeftInset,
} from './NewslettersPageSignUpTrayShared';

type Props = {
	onClose: () => void;
};

/** Lets the tray move focus to the message so it's announced */
export const CONFIRMATION_FOCUS_TARGET = 'confirmation';

const tickSize = 28;

/**
 * The close button sits above the message on mobile. From desktop the
 * logo and divider sit to its left.
 */
const trayContentStyles = css`
	${center}
	box-sizing: border-box;
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	grid-template-areas:
		'close'
		'message';

	${from.desktop} {
		/* From Figma: the message is 697px wide */
		grid-template-columns: auto auto minmax(0, 697px) minmax(0, 1fr);
		grid-template-areas: 'logo divider message close';
		align-items: start;
		padding: 0 ${space[5]}px;
	}

	${from.wide} {
		padding-left: ${wideLeftInset}px;
	}
`;

const closeStyles = css`
	grid-area: close;
	justify-self: end;
	padding: ${space[3]}px ${mobileEdgeInset}px 0;

	${from.desktop} {
		padding: ${space[4]}px 0 0 ${space[5]}px;
	}
`;

const messageWrapperStyles = css`
	grid-area: message;
	padding: ${space[4]}px ${mobileEdgeInset}px ${space[6]}px;

	${from.desktop} {
		padding: ${space[6]}px 0;
	}
`;

const messageStyles = css`
	${textSans17};
	display: flex;
	align-items: flex-start;
	gap: ${space[3]}px;
	margin: 0;
	padding: ${space[3]}px ${space[3]}px ${space[4]}px;
	border: 1px solid ${palette('--newsletters-page-tray-divider')};
	border-radius: 4px;
	color: ${palette('--newsletters-page-tray-text-strong')};

	strong {
		${textSansBold17};
	}

	svg {
		flex: 0 0 auto;
		width: ${tickSize}px;
		height: ${tickSize}px;
		fill: ${palette('--newsletters-page-tray-success-icon')};
	}

	/* Focused only so screen readers announce it; it isn't interactive */
	:focus {
		outline: none;
	}
`;

/**
 * The sign-up tray's "Signed up" state. Stays until the reader closes it
 * or selects another newsletter.
 */
export const NewslettersPageSignUpTrayConfirmation = ({ onClose }: Props) => (
	<div css={trayStyles} data-component="newsletters-page-sign-up-tray">
		<div css={trayContentStyles}>
			<TrayLogo />
			<div css={messageWrapperStyles}>
				<p
					css={messageStyles}
					tabIndex={-1}
					data-tray-focus={CONFIRMATION_FOCUS_TARGET}
				>
					<SvgTickRound />
					<span>
						<strong>You’re signed up!</strong> Your newsletters will
						arrive in your email inbox.
					</span>
				</p>
			</div>
			<div css={closeStyles}>
				<TrayIconButton
					label="Close sign-up confirmation"
					icon={<SvgCross />}
					onClick={onClose}
				/>
			</div>
		</div>
	</div>
);
