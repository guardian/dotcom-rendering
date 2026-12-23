import { css } from '@emotion/react';
import { between, from, space, until } from '@guardian/source/foundations';
import { AffiliateDisclaimer } from '../../components/AffiliateProducts/AffiliateDisclaimer';
import { MainMedia } from '../../components/MainMedia';
import { ArticleDisplay, type ArticleFormat } from '../../lib/articleFormat';
import { getZIndex } from '../../lib/getZIndex';
import { palette as themePalette } from '../../palette';
import type { ArticleDeprecated } from '../../types/article';
import type { ArticleGridLayout } from './deriveArticleGridLayout';
import { GridItem } from './GridItem';

const immersiveMediaBelowTablet = css`
	${until.tablet} {
		position: relative;
		overflow: hidden;

		> div {
			height: 100%;
		}
	}
`;

const landscapeMediaMargins = css`
	${from.tablet} {
		margin-left: -20px;
		margin-right: -20px;
	}
`;

const portraitMediaSizing = css`
	aspect-ratio: 4 / 5;
	${from.leftCol} {
		grid-template-rows: auto 1fr max-content;
	}
`;

const labsPortraitMediaSizing = css`
	${until.tablet} {
		position: relative;
		width: 100%;
		min-width: 0;
		aspect-ratio: 4 / 5;
		overflow: hidden;
		background-color: ${themePalette('--headline-background')};
		> div {
			position: absolute;
			inset: 0;
		}
	}
`;

const landscapeMediaSizing = (headerHeight: number) => css`
	position: relative;
	aspect-ratio: 4 / 5;
	> div {
		position: absolute;
		inset: 0;
	}
	${from.mobileLandscape} {
		aspect-ratio: 5 / 4;
	}
	${from.desktop} {
		aspect-ratio: auto;
		height: calc(100vh - ${headerHeight}px);
	}
`;

const portraitImageFill = css`
	> div {
		height: 100%;
	}
	${from.leftCol} {
		aspect-ratio: 4 / 5;
	}
`;

/**
 * Once the reader starts the main video, hide the headline and the gradient.
 * DCR removes the YouTube poster overlay when play is pressed, so
 * "atom present, overlay gone" means playback has started.
 * This can't detect pausing.
 */
const hideTextOverlayOnceVideoStarts = css`
	&:has([data-component='youtube-atom']):not(
			:has([data-testid^='youtube-overlay-'])
		) {
		/* The headline is a later sibling of this grid area */
		~ [data-gu-name='headline'] {
			display: none;
		}

		&::after {
			display: none;
		}
	}
`;

export const ArticleGridMainMedia = ({
	article,
	format,
	layout,
}: {
	article: ArticleDeprecated;
	format: ArticleFormat;
	layout: ArticleGridLayout;
}) => {
	const {
		hasPageSkin,
		avatarUrl,
		immersiveHeaderHeight,
		isImmersive,
		isImmersiveLandscape,
		isImmersivePortrait,
		isImmersiveWeekendRead,
		isInteractiveTopHat,
		isDocumentary,
		layoutType,
		mainMediaAspectRatio,
		usesImmersiveImageProportions,
	} = layout;
	const displayAvatarUrl = avatarUrl != null;
	const usesNativeMediaAspectRatio =
		!usesImmersiveImageProportions ||
		(isImmersivePortrait &&
			!isImmersiveWeekendRead &&
			article.mainMediaElements[0]?._type ===
				'model.dotcomrendering.pageElements.MediaAtomBlockElement');
	const contentLayoutName = `${ArticleDisplay[format.display]}Layout`;
	const hasLabsPortraitImage =
		layout.isLabs && isImmersivePortrait && usesImmersiveImageProportions;
	const hideCaptionBeneathMainMedia =
		layoutType === 'media' ||
		isDocumentary ||
		layout.isInteractiveTopHat ||
		isImmersiveLandscape ||
		isImmersivePortrait;

	return (
		<GridItem
			area="media"
			layoutType={layoutType}
			format={format}
			hasPageSkin={hasPageSkin}
			css={[
				isImmersive &&
					css`
						${from.tablet} {
							align-self: start;
						}
					`,
				isImmersive &&
					usesNativeMediaAspectRatio &&
					mainMediaAspectRatio != null &&
					css`
						${from.tablet} {
							aspect-ratio: ${mainMediaAspectRatio.replace(
								':',
								' / ',
							)};
						}
					`,
				isImmersiveLandscape && landscapeMediaMargins,
				isImmersivePortrait && portraitMediaSizing,
				isImmersivePortrait &&
					!isImmersiveWeekendRead &&
					css`
						${between.tablet.and.desktop} {
							margin-left: -20px;
							margin-right: -20px;
						}
					`,
				isImmersive &&
					!isImmersiveWeekendRead &&
					immersiveMediaBelowTablet,
				hasLabsPortraitImage && labsPortraitMediaSizing,
				isImmersiveLandscape &&
					usesImmersiveImageProportions &&
					landscapeMediaSizing(immersiveHeaderHeight),
				isImmersivePortrait &&
					usesImmersiveImageProportions &&
					portraitImageFill,
				displayAvatarUrl && layoutType === 'picture'
					? css`
							margin-top: ${space[2]}px;
						`
					: undefined,
				isInteractiveTopHat &&
					css`
						z-index: ${getZIndex('mediaOverlay')};
					`,
				isDocumentary &&
					css`
						${hideTextOverlayOnceVideoStarts}
						${until.tablet} {
							aspect-ratio: 4 / 5;
						}
						position: relative;
						&::after {
							content: '';
							position: absolute;
							left: 0;
							right: 0;
							bottom: 0;
							height: 60%;
							z-index: ${getZIndex('mediaOverlay')};
							pointer-events: none;
							background-color: ${themePalette(
								'--article-background',
							)};
							mask-image: linear-gradient(
								to top,
								rgba(0, 0, 0, 1) 0%,
								rgba(0, 0, 0, 0.95) 15%,
								rgba(0, 0, 0, 0.75) 40%,
								rgba(0, 0, 0, 0.35) 70%,
								rgba(0, 0, 0, 0) 100%
							);
						}
					`,
			]}
		>
			<div>
				<MainMedia
					format={format}
					elements={article.mainMediaElements}
					host={article.config.host}
					pageId={article.pageId}
					webTitle={article.webTitle}
					ajaxUrl={article.config.ajaxUrl}
					switches={article.config.switches}
					isAdFreeUser={article.isAdFreeUser}
					isSensitive={article.config.isSensitive}
					editionId={article.editionId}
					hideCaption={hideCaptionBeneathMainMedia}
					shouldHideAds={article.shouldHideAds}
					contentType={article.contentType}
					contentLayout={contentLayoutName}
					articleArrangement={layoutType}
					mobileAspectRatio={isDocumentary ? '4:5' : undefined}
				/>
				{article.affiliateLinksDisclaimerRequired && !isImmersive && (
					<AffiliateDisclaimer
						cssOverrides={css`
							margin: ${space[4]}px 0;
						`}
					/>
				)}
			</div>
		</GridItem>
	);
};
