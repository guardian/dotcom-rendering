import { css } from '@emotion/react';
import {
	breakpoints,
	from,
	space,
	textSans14,
	textSans15,
} from '@guardian/source/foundations';
import type {
	ThemeTextInput,
	ThemeUserFeedback,
} from '@guardian/source/react-components';
import {
	Button,
	InlineError,
	SvgChevronDownSingle,
	TextInput,
} from '@guardian/source/react-components';
import { ToggleSwitch } from '@guardian/source-development-kitchen/react-components';
import type { ChangeEventHandler, FormEventHandler, ReactNode } from 'react';
import { center } from '../lib/center';
import type { SelectedNewsletter } from '../lib/newslettersPageSelection';
import { palette } from '../palette';
import { NewsletterPrivacyMessage } from './NewsletterPrivacyMessage';
import {
	mobileEdgeInset,
	pluraliseNewsletters,
	SelectedNewslettersSummary,
	trayButtonTheme,
	TrayIconButton,
	TrayLogo,
	trayStyles,
	wideLeftInset,
} from './NewslettersPageSignUpTrayShared';

export type NewslettersPageSignUpTrayFormStatus =
	| 'NotSent'
	| 'Loading'
	| 'EmptyEmail'
	| 'InvalidEmail'
	| 'Failed';

type Props = {
	selectedNewsletters: readonly SelectedNewsletter[];
	email: string;
	status: NewslettersPageSignUpTrayFormStatus;
	onEmailChange: ChangeEventHandler<HTMLInputElement>;
	onSubmit: FormEventHandler<HTMLFormElement>;
	onCollapse: () => void;
	/** The marketing toggle is hidden when this is `undefined` */
	marketingOptIn?: boolean;
	onMarketingOptInChange?: (marketingOptIn: boolean) => void;
	isSignedIn?: boolean | 'Pending';
	/** reCAPTCHA, if needed */
	children?: ReactNode;
};

/** Lets the tray move focus to the email input */
export const EMAIL_FOCUS_TARGET = 'email';

export const EMAIL_INPUT_ID = 'newsletters-page-sign-up-tray-email';

const FAILURE_MESSAGE_ID = 'newsletters-page-sign-up-tray-failure';

/** Source's tablet container, less the two 20px gutters. */
const formWidth = breakpoints.tablet - 2 * space[5];

const emailErrorMessage = (
	status: NewslettersPageSignUpTrayFormStatus,
): string | undefined => {
	switch (status) {
		case 'EmptyEmail':
			return 'Please enter your email address';
		case 'InvalidEmail':
			return 'Please enter a valid email address';
		case 'NotSent':
		case 'Loading':
		case 'Failed':
			return undefined;
	}
};

/**
 * Two rows on mobile: the summary with the collapse button, then the form.
 * From leftCol the logo and divider sit to the left of both.
 */
const trayContentStyles = css`
	${center}
	box-sizing: border-box;
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto;
	grid-template-areas:
		'summary collapse'
		'form form';

	${from.phablet} {
		padding: 0 ${space[5]}px;
	}

	${from.desktop} {
		grid-template-columns: minmax(0, ${formWidth}px) minmax(0, 1fr);
		grid-template-areas:
			'summary collapse'
			'form collapse';
		align-items: start;
	}

	${from.leftCol} {
		grid-template-columns: auto auto minmax(0, ${formWidth}px) minmax(
				0,
				1fr
			);
		grid-template-areas:
			'logo divider summary collapse'
			'logo divider form collapse';
	}

	${from.wide} {
		padding-left: ${wideLeftInset}px;
	}
`;

const summaryStyles = css`
	grid-area: summary;
	display: flex;
	align-items: center;
	gap: ${space[2]}px;
	min-width: 0;
	padding: ${space[3]}px ${space[3]}px ${space[3]}px ${mobileEdgeInset}px;
	border-bottom: 1px solid ${palette('--newsletters-page-tray-divider')};

	${from.phablet} {
		grid-column: 1 / -1;
		padding: ${space[3]}px ${space[12]}px ${space[4] - 1}px 0;
	}

	${from.desktop} {
		grid-column: 1;
		padding-top: ${space[4]}px;
		padding-right: 0;
	}

	${from.leftCol} {
		grid-column: 3;
	}
`;

const collapseStyles = css`
	grid-area: collapse;
	display: flex;
	align-items: center;
	padding: ${space[3]}px ${mobileEdgeInset}px ${space[3]}px 0;
	border-bottom: 1px solid ${palette('--newsletters-page-tray-divider')};

	${from.phablet} {
		justify-self: end;
		padding: ${space[4]}px 0 0 ${space[5]}px;
		border-bottom: none;
	}
`;

const formStyles = css`
	grid-area: form;
	display: flex;
	flex-direction: column;
	gap: ${space[3]}px;
	min-width: 0;
	padding: ${space[3]}px ${mobileEdgeInset}px ${space[5]}px;

	${from.phablet} {
		padding-right: 0;
		padding-left: 0;
	}

	${from.desktop} {
		gap: ${space[2]}px;
		padding: ${space[5]}px 0 ${space[6]}px;
	}
`;

/** The input and button sit side by side from 660px (Source's phablet). */
const fieldRowStyles = css`
	display: flex;
	flex-direction: column;
	gap: ${space[3]}px;

	${from.phablet} {
		flex-direction: row;
		align-items: flex-end;
	}
`;

const emailFieldStyles = css`
	flex: 1 1 auto;
	min-width: 0;
`;

const submitButtonStyles = css`
	width: 100%;
	justify-content: center;

	${from.phablet} {
		width: auto;
		min-width: 230px;
		flex: 0 0 auto;
	}
`;

const marketingToggleStyles = css`
	box-sizing: border-box;
	padding: ${space[2]}px;
	border: 1px solid ${palette('--newsletters-page-tray-divider')};
	border-radius: 4px;

	label {
		${textSans14};
		display: flex;
		color: ${palette('--newsletters-page-tray-text-strong')};
	}
`;

const failureStyles = css`
	${textSans15};
`;

const privacyMessageStyles = css`
	color: ${palette('--newsletters-page-tray-text-subdued')};
`;

const inputTheme: Partial<ThemeTextInput> = {
	textLabel: palette('--newsletters-page-tray-text-strong'),
	textError: palette('--newsletters-page-tray-error'),
	borderError: palette('--newsletters-page-tray-error'),
};

const errorTheme: Partial<ThemeUserFeedback> = {
	textError: palette('--newsletters-page-tray-error'),
};

/**
 * The sign-up tray's "Enter email" state. Presentational only;
 * `NewslettersPageSignUpTray.island` handles validation and the request.
 */
export const NewslettersPageSignUpTrayForm = ({
	selectedNewsletters,
	email,
	status,
	onEmailChange,
	onSubmit,
	onCollapse,
	marketingOptIn,
	onMarketingOptInChange,
	isSignedIn,
	children,
}: Props) => {
	const count = selectedNewsletters.length;
	const isLoading = status === 'Loading';

	return (
		<div css={trayStyles} data-component="newsletters-page-sign-up-tray">
			<div css={trayContentStyles}>
				<TrayLogo breakpoint="leftCol" width={128} topInset={22} />
				<div css={summaryStyles}>
					<SelectedNewslettersSummary
						selectedNewsletters={selectedNewsletters}
					/>
				</div>
				<div css={collapseStyles}>
					<TrayIconButton
						label="Collapse sign-up form"
						icon={<SvgChevronDownSingle />}
						onClick={onCollapse}
						disabled={isLoading}
					/>
				</div>
				<form
					css={formStyles}
					onSubmit={onSubmit}
					noValidate={true}
					aria-label="Sign up to newsletters"
				>
					<div css={fieldRowStyles}>
						<div css={emailFieldStyles}>
							<TextInput
								id={EMAIL_INPUT_ID}
								name="email"
								type="email"
								autoComplete="email"
								label="Enter your email"
								value={email}
								onChange={onEmailChange}
								error={emailErrorMessage(status)}
								readOnly={isLoading}
								theme={inputTheme}
								data-tray-focus={EMAIL_FOCUS_TARGET}
								// Overrides the input's own description, which
								// is only set for errors about the email
								{...(status === 'Failed' && {
									'aria-describedby': FAILURE_MESSAGE_ID,
								})}
							/>
						</div>
						<Button
							type="submit"
							priority="primary"
							theme={trayButtonTheme}
							cssOverrides={submitButtonStyles}
							isLoading={isLoading}
							loadingAnnouncement="Signing you up…"
							disabled={isLoading}
						>
							Sign up to {pluraliseNewsletters(count)}
						</Button>
					</div>
					{status === 'Failed' && (
						<InlineError
							id={FAILURE_MESSAGE_ID}
							theme={errorTheme}
							cssOverrides={failureStyles}
						>
							Sign up failed. Please try again.
						</InlineError>
					)}
					{marketingOptIn !== undefined && (
						<div css={marketingToggleStyles}>
							<ToggleSwitch
								id="newsletters-page-sign-up-tray-marketing"
								checked={marketingOptIn}
								onClick={(event) => {
									// The switch is a button with no type, so would submit the form
									event.preventDefault();
									if (!isLoading) {
										onMarketingOptInChange?.(
											!marketingOptIn,
										);
									}
								}}
								label="Get updates about our journalism and ways to support and enjoy our work. Toggle to opt out."
								labelPosition="left"
							/>
						</div>
					)}
					{children}
					<NewsletterPrivacyMessage
						isSignedIn={isSignedIn}
						cssOverrides={privacyMessageStyles}
					/>
				</form>
			</div>
		</div>
	);
};
