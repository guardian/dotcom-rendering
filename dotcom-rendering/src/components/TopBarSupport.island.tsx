/**
 * @file
 * This file was largely lifted from https://github.com/guardian/dotcom-rendering/blob/b3ef504acd00d48e765e0656be5ffbad88981a39/dotcom-rendering/src/components/SupportTheG.importable.tsx
 */
import { css } from '@emotion/react';
import { getCookie, isUndefined } from '@guardian/libs';
import type { ComponentEvent } from '@guardian/ophan-tracker-js';
import type {
	HeaderPayload,
	ModuleData,
	ModuleDataResponse,
} from '@guardian/support-dotcom-components/dist/dotcom/types';
import type {
	HeaderProps,
	Tracking,
} from '@guardian/support-dotcom-components/dist/shared/types';
import { useEffect, useState } from 'react';
import { submitComponentEvent } from '../client/ophan/ophan';
import {
	getAuthHeaders,
	getPurchaseInfo,
	shouldHideSupportMessaging,
} from '../lib/contributions';
import { getHeader } from '../lib/sdcRequests';
import { useAB } from '../lib/useAB';
import { useIsSignedIn } from '../lib/useAuthStatus';
import { useCountryCode } from '../lib/useCountryCode';
import { usePageViewId } from '../lib/usePageViewId';
import { useConfig } from './ConfigContext';

type Props = {
	contributionsServiceUrl: string;
	pageUrl: string;
	tagIds?: string[];
	sectionId?: string;
	contentType?: string;
	onShowSignInTextOnMobileChange: (show: boolean) => void;
};

const headerStyles = css`
	display: flex;
	flex-direction: column;
	align-items: center;
	overflow-wrap: nowrap;
`;

type ReaderRevenueLinksRemoteProps = {
	countryCode: string;
	pageViewId: string;
	contributionsServiceUrl: string;
	pageUrl: string;
	tagIds?: string[];
	sectionId?: string;
	contentType?: string;
	onShowSignInTextOnMobileChange: (show: boolean) => void;
};

const ReaderRevenueLinksRemote = ({
	countryCode,
	pageViewId,
	contributionsServiceUrl,
	pageUrl,
	tagIds,
	sectionId,
	contentType,
	onShowSignInTextOnMobileChange,
}: ReaderRevenueLinksRemoteProps) => {
	const [supportHeaderResponse, setSupportHeaderResponse] =
		useState<ModuleData<HeaderProps> | null>(null);
	const [SupportHeader, setSupportHeader] =
		useState<React.ElementType<HeaderProps> | null>(null);
	const isSignedIn = useIsSignedIn();

	const { renderingTarget } = useConfig();
	const abTests = useAB();

	useEffect(() => {
		if (isUndefined(countryCode) || isSignedIn === 'Pending') {
			return;
		}

		const hideSupportMessagingForUser =
			shouldHideSupportMessaging(isSignedIn);

		if (hideSupportMessagingForUser === 'Pending') {
			// We don't yet know the user's supporter status
			return;
		}

		const requestData: HeaderPayload = {
			targeting: {
				showSupportMessaging: !hideSupportMessagingForUser,
				countryCode,
				mvtId: Number(
					getCookie({ name: 'GU_mvt_id', shouldMemoize: true }),
				),
				purchaseInfo: getPurchaseInfo(),
				isSignedIn,
				inHoldbackGroup:
					abTests?.isUserInTestGroup(
						'growth-holdback-group',
						'control',
					) ?? false,
				tagIds,
				sectionId,
				contentType,
			},
		};

		let cancelled = false;
		getAuthHeaders()
			.then((headers) =>
				getHeader(contributionsServiceUrl, requestData, headers),
			)
			.then((response: ModuleDataResponse<HeaderProps>) => {
				if (cancelled) {
					return null;
				}

				if (!response.data) {
					setSupportHeader(null);
					setSupportHeaderResponse(null);
					onShowSignInTextOnMobileChange(true);
					return null;
				}

				const { module } = response.data;
				const { abTestName, abTestVariant } = module.props.tracking;
				onShowSignInTextOnMobileChange(
					!(
						abTestName.startsWith('HEADER_MOBILE_SIGN_IN') &&
						abTestVariant &&
						abTestVariant !== 'CONTROL'
					),
				);
				setSupportHeaderResponse(module);

				return (
					module.name === 'SignInPromptHeader'
						? /* webpackChunkName: "sign-in-prompt-header" */
							import('./marketing/header/SignInPromptHeader')
						: /* webpackChunkName: "header" */
							import('./marketing/header/Header')
				).then(
					(
						headerModule: Record<
							string,
							React.ElementType<HeaderProps>
						>,
					) => {
						if (!cancelled) {
							setSupportHeader(
								() => headerModule[module.name] ?? null,
							);
						}
					},
				);
			})
			.catch((error) => {
				if (cancelled) {
					return;
				}
				setSupportHeader(null);
				setSupportHeaderResponse(null);
				onShowSignInTextOnMobileChange(true);
				const msg = `Error importing RR header links: ${String(error)}`;
				console.log(msg);
				window.guardian.modules.sentry.reportError(
					new Error(msg),
					'rr-header-links',
				);
			});
		return () => {
			cancelled = true;
		};
	}, [
		countryCode,
		isSignedIn,
		contributionsServiceUrl,
		pageViewId,
		pageUrl,
		abTests,
		tagIds,
		sectionId,
		contentType,
		onShowSignInTextOnMobileChange,
	]);

	if (SupportHeader !== null && supportHeaderResponse) {
		const { props } = supportHeaderResponse;
		const tracking: Tracking = {
			...props.tracking,
			ophanPageId: pageViewId,
			platformId: 'GUARDIAN_WEB',
			referrerUrl: pageUrl,
		};
		const enrichedProps: HeaderProps = {
			...props,
			tracking,
			submitComponentEvent: (componentEvent: ComponentEvent) =>
				submitComponentEvent(componentEvent, renderingTarget),
		};

		return (
			<div css={headerStyles}>
				{}
				<SupportHeader {...enrichedProps} />
			</div>
		);
	}

	return null;
};

/**
 * Shows support messaging and a CTA (call to action) button in the top bar
 * Messaging comes from the RRCP (reader revenue control panel) via the
 * contributions service
 *
 * ## Why does this need to be an Island?
 *
 * Reader revenue links are entirely client-side and specific to a unique
 * page view. They also relying on getting a country code.
 *
 * ---
 *
 * (No visual story exists)
 */
export const TopBarSupport = ({
	contributionsServiceUrl,
	pageUrl,
	tagIds,
	sectionId,
	contentType,
	onShowSignInTextOnMobileChange,
}: Props) => {
	const { renderingTarget } = useConfig();
	const countryCode = useCountryCode('support-the-Guardian');
	const pageViewId = usePageViewId(renderingTarget);

	if (isUndefined(countryCode) || isUndefined(pageViewId)) {
		return null;
	}

	return (
		<ReaderRevenueLinksRemote
			countryCode={countryCode}
			pageViewId={pageViewId}
			contributionsServiceUrl={contributionsServiceUrl}
			pageUrl={pageUrl}
			tagIds={tagIds}
			sectionId={sectionId}
			contentType={contentType}
			onShowSignInTextOnMobileChange={onShowSignInTextOnMobileChange}
		/>
	);
};
