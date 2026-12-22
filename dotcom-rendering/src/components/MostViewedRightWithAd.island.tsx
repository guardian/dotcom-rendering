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
}: Props) => {
	const componentDataAttribute = 'most-viewed-right-container';
	const { renderingTarget } = useConfig();
	const isApps = renderingTarget === 'Apps';
	const adBlockerDetected = useAdBlockInUse();
	const [heightIsAvailable, setHeightIsAvailable] = useState<boolean>(false);

	// We don't always show the most viewed component - it depends on the length of the article
	// This effect determines whether to show the most viewed, depending on the computed height of the container
	useEffect(() => {
		const containingElement = document.querySelector<HTMLDivElement>(
			`[data-container="${componentDataAttribute}"]`,
		);
		const height = containingElement?.getBoundingClientRect().height;

		const articleBodyStart = document
			.querySelector('[data-gu-name="body"]')
			?.getBoundingClientRect().y;
		const firstImmersiveWeightingStart = document
			.querySelector('[data-spacefinder-role="immersive"]')
			?.getBoundingClientRect().y;

		const availableSpaceBeforeImmersive =
			// If there is no immersive weighted image in the article, default to true
			isUndefined(firstImmersiveWeightingStart) ||
			// Otherwise, check if there's enough space
			firstImmersiveWeightingStart - (articleBodyStart ?? 0) >
				MAX_HEIGHT_PX;

		setHeightIsAvailable(
			!isUndefined(height) &&
				height >= MAX_HEIGHT_PX &&
				!!availableSpaceBeforeImmersive,
		);
	}, [componentDataAttribute]);

	if (!heightIsAvailable) {
		return null;
	}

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
						stickToTop={!!adBlockerDetected || !renderAds}
					/>
				</div>
			)}

			{isApps && <RightAdsPlaceholder />}
		</div>
	);
};
