import { css } from '@emotion/react';
import { isUndefined } from '@guardian/libs';
import { useEffect, useState } from 'react';
import { useAdBlockInUse } from '../lib/useAdBlockInUse';
import { MostViewedRight } from './MostViewedRight';

type Props = {
	componentDataAttribute: string;
	maxHeightPx: number;
	limitItems?: number;
	renderAds: boolean;
};

export const MostViewedRightWrapper = ({
	componentDataAttribute,
	maxHeightPx,
	limitItems,
	renderAds,
}: Props) => {
	const adBlockerDetected = useAdBlockInUse();
	const [heightIsAvailable, setHeightIsAvailable] = useState<boolean>(false);

	// We don't always show the most viewed component - it depends on the length of the article
	// This effect determines whether to show the most viewed, depending on the computed height
	// of the container and the available space before an item which extends into the right column
	// i.e. an immersive weighted image or figure
	useEffect(() => {
		const getRect = (selector: string) =>
			document.querySelector(selector)?.getBoundingClientRect() ??
			undefined;
		const containingElementHeight = getRect(
			`[data-container="${componentDataAttribute}"]`,
		)?.height;

		const articleBodyStart = getRect('[data-gu-name="body"]')?.y;
		const firstImmersiveWeightingStart = getRect(
			'[data-spacefinder-role="immersive"],[data-spacefinder-role="fullWidth"]',
		)?.y;

		const availableSpaceBeforeImmersive =
			// If there is no immersive weighted image in the article, default to true
			isUndefined(firstImmersiveWeightingStart) ||
			// Otherwise, check if there's enough space
			firstImmersiveWeightingStart - (articleBodyStart ?? 0) >
				maxHeightPx;

		setHeightIsAvailable(
			!isUndefined(containingElementHeight) &&
				containingElementHeight >= maxHeightPx &&
				!!availableSpaceBeforeImmersive,
		);
	}, [componentDataAttribute, maxHeightPx]);

	if (!heightIsAvailable) {
		return null;
	}

	const stickToTop = !!adBlockerDetected || !renderAds;

	return (
		<div
			css={css`
				height: auto;
			`}
		>
			<MostViewedRight limitItems={limitItems} stickToTop={stickToTop} />
		</div>
	);
};
