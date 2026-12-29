import { css } from '@emotion/react';
import { isUndefined } from '@guardian/libs';
import { space } from '@guardian/source/foundations';
import { useEffect, useState } from 'react';
import { type ArticleFormat } from '../lib/articleFormat';
import { useAdBlockInUse } from '../lib/useAdBlockInUse';
import { RightAdsPlaceholder } from './AdPlaceholder.apps';
import { AdSlot } from './AdSlot.web';
import { useConfig } from './ConfigContext';
import { MostViewedRight } from './MostViewedRight';

type Props = {
	format: ArticleFormat;
	isPaidContent: boolean;
	renderAds: boolean;
	shouldHideReaderRevenue: boolean;
	shouldHideMostViewed?: boolean;
	limitItems?: number;
};

/**
 * The maximum height of the container that may contain
 * a right ad slot and a most viewed component
 */
const MAX_HEIGHT_PX = 1600;

/**
 * Wrapping `MostViewedRight` so we can determine whether or not
 * there's enough vertical space in the container to render it.
 *
 * ## Why does this need to be an Island?
 *
 * We may show the most viewed component depending on the length of the article,
 * based on the computed height of the container and the height of this component is
 * changed dynamically.
 *
 * ---
 *
 * (No visual story exists)
 */
export const MostViewedRightWithAd = ({
	format,
	isPaidContent,
	renderAds,
	shouldHideReaderRevenue,
	shouldHideMostViewed = false,
	limitItems = undefined,
}: Props) => {
	const componentDataAttribute = 'most-viewed-right-container';
	const { renderingTarget } = useConfig();
	const isApps = renderingTarget === 'Apps';

	return (
		<div
			// This attribute is necessary so that most viewed wrapper
			// can measure the height of this component
			data-container={componentDataAttribute}
			css={css`
				/* On Apps - we don't restrict the height, so the ads can be spaced along the entire article height
				 * On Web - we restrict the height to the maximum height, so that the top right ad can be sticky until the
				 *          most viewed component is in view at MAX_HEIGHT_PX, or 100% of the article height if it is a short article
				*/
				height: ${isApps ? '100%' : `min(100%, ${MAX_HEIGHT_PX}px)`};
				display: flex;
			`}
		>
			<MostViewedWithAdWrapper
				format={format}
				isPaidContent={isPaidContent}
				renderAds={renderAds}
				shouldHideReaderRevenue={shouldHideReaderRevenue}
				shouldHideMostViewed={shouldHideMostViewed}
				limitItems={limitItems}
				componentDataAttribute={componentDataAttribute}
				isApps={isApps}
			/>
		</div>
	);
};

type MostViewedWithAdWrapperProps = Props & {
	componentDataAttribute: string;
	isApps: boolean;
};

const MostViewedWithAdWrapper = ({
	renderAds,
	format,
	isPaidContent,
	shouldHideReaderRevenue,
	shouldHideMostViewed = false,
	limitItems,
	componentDataAttribute,
	isApps,
}: MostViewedWithAdWrapperProps) => {
	const adBlockerDetected = useAdBlockInUse() ?? false;
	const [heightIsAvailable, setHeightIsAvailable] = useState<boolean>(false);

	// We don't always show the most viewed component - it depends if there's enough space
	// This effect determines whether to show the most viewed, depending on the computed height
	// of the container and the available space before an item which extends into the right column
	// i.e. an immersive weighted image or figure
	useEffect(() => {
		const getRect = (selector: string) =>
			document.querySelector(selector)?.getBoundingClientRect() ??
			undefined;
		const containingElement = getRect(
			`[data-container="${componentDataAttribute}"]`,
		);

		// Identifing the y coordinate of the first figure which occupies space in the right column
		const firstElementInRightColY = getRect(
			'[data-spacefinder-role="immersive"],[data-spacefinder-role="fullWidth"]',
		)?.y;

		const availableSpaceBeforeImmersive =
			// If there is no immersive weighted image in the article, default to true
			isUndefined(firstElementInRightColY) ||
			// Otherwise, check if there's enough space
			firstElementInRightColY - (containingElement?.y ?? 0) >
				MAX_HEIGHT_PX;

		setHeightIsAvailable(
			!isUndefined(containingElement?.height) &&
				containingElement.height >= MAX_HEIGHT_PX &&
				!!availableSpaceBeforeImmersive,
		);
	}, [componentDataAttribute]);

	if (!heightIsAvailable) {
		return null;
	}

	return (
		<div
			css={css`
				display: flex;
				flex-direction: column;
				gap: ${space[6]}px;
			`}
		>
			{renderAds ? (
				<AdSlot
					position="right"
					display={format.display}
					isPaidContent={isPaidContent}
					shouldHideReaderRevenue={shouldHideReaderRevenue}
				/>
			) : null}

			{!isPaidContent && !shouldHideMostViewed && (
				<div
					css={css`
						height: auto;
					`}
				>
					<MostViewedRight
						limitItems={limitItems}
						stickToTop={!!adBlockerDetected || !renderAds}
					/>
				</div>
			)}

			{isApps && <RightAdsPlaceholder />}
		</div>
	);
};
