import { css } from '@emotion/react';
import { from, space, until } from '@guardian/source/foundations';
import { Hide } from '@guardian/source/react-components';
import { ArticleMetaApps } from '../../components/ArticleMeta.apps';
import { ArticleMeta } from '../../components/ArticleMeta.web';
import { DecideLines } from '../../components/DecideLines';
import { GuardianLabsLines } from '../../components/GuardianLabsLines';
import {
	ArticleDesign,
	ArticleDisplay,
	type ArticleFormat,
	ArticleSpecial,
} from '../../lib/articleFormat';
import { palette as themePalette } from '../../palette';
import type { ArticleDeprecated } from '../../types/article';
import type { RenderingTarget } from '../../types/renderingTarget';
import type { ArticleGridLayout } from './deriveArticleGridLayout';
import { GridItem } from './GridItem';
import { topHatFurnitureBackgroundStyles } from './sharedStandardLayoutArticleGridStyles';

const stretchLines = css`
	${until.phablet} {
		margin-left: -20px;
		margin-right: -20px;
	}
	${until.mobileLandscape} {
		margin-left: -10px;
		margin-right: -10px;
	}
`;

const picAndCommentLeftColLines = (avatarDisplayed: boolean) => css`
	${avatarDisplayed && `display: none;`}
	margin-bottom: 4px;
	${from.leftCol} {
		display: block;
		${avatarDisplayed && `margin-top: -28px;`}
	}
`;

export const ArticleGridMeta = ({
	article,
	format,
	renderingTarget,
	layout,
}: {
	article: ArticleDeprecated;
	format: ArticleFormat;
	renderingTarget: RenderingTarget;
	layout: ArticleGridLayout;
}) => {
	const {
		avatarUrl,
		captionText,
		hasPageSkin,
		isImmersive,
		isImmersiveLandscape,
		isImmersivePortrait,
		isInteractiveTopHat,
		isDocumentary,
		layoutType,
	} = layout;
	const { branding } = article.commercialProperties[article.editionId];
	const isWeb = renderingTarget === 'Web';
	const isApps = renderingTarget === 'Apps';
	const displayAvatarUrl = avatarUrl != null;
	const articleMeta = (
		<ArticleMeta
			branding={branding}
			layoutType={layoutType}
			format={format}
			pageId={article.pageId}
			webTitle={article.webTitle}
			byline={article.byline}
			source={article.config.source}
			tags={article.tags}
			primaryDateline={article.webPublicationDateDisplay}
			secondaryDateline={article.webPublicationSecondaryDateDisplay}
			webPublicationDate={article.webPublicationDate}
			firstPublicationDate={article.firstPublicationDate}
			isCommentable={article.isCommentable}
			discussionApiUrl={article.config.discussionApiUrl}
			shortUrlId={article.config.shortUrlId}
			mainMediaElements={article.mainMediaElements}
		/>
	);

	return (
		<GridItem
			area="meta"
			layoutType={layoutType}
			format={format}
			hasPageSkin={hasPageSkin}
			element="aside"
			css={[
				isImmersive &&
					branding != null &&
					captionText != null &&
					css`
						${until.desktop} {
							padding-top: ${space[3]}px;
						}
					`,
				isImmersivePortrait &&
					css`
						${from.leftCol} {
							margin-right: -10px;
						}
					`,
				isImmersiveLandscape &&
					css`
						${from.leftCol} {
							padding-top: ${space[4]}px;
						}
					`,
				isInteractiveTopHat &&
					css`
						${topHatFurnitureBackgroundStyles}
						padding-bottom: ${space[4]}px;
					`,
			]}
		>
			{isDocumentary && (
				<img
					src="https://interactive.guim.co.uk/atoms/2026/11/2026-naza-doc/assets/v/1796750347/film-page/guardian-docs-logo.svg"
					alt="Guardian Docs Logo"
				/>
			)}
			{format.display !== ArticleDisplay.Immersive &&
				format.design !== ArticleDesign.Audio &&
				layoutType !== 'immersivePortrait' &&
				!isInteractiveTopHat &&
				!isDocumentary && (
					<div
						css={[
							(layoutType === 'picture' ||
								layoutType === 'comment') &&
								picAndCommentLeftColLines(
									displayAvatarUrl ||
										layoutType === 'comment',
								),
							stretchLines,
						]}
					>
						{isWeb &&
						format.theme === ArticleSpecial.Labs &&
						format.design !== ArticleDesign.Video ? (
							<GuardianLabsLines />
						) : (
							<DecideLines
								format={format}
								color={themePalette('--article-border')}
								displayingAvatar={
									displayAvatarUrl &&
									(layoutType === 'picture' ||
										layoutType === 'comment')
								}
							/>
						)}
					</div>
				)}
			{isApps ? (
				<>
					<Hide from="leftCol">
						<ArticleMetaApps
							branding={branding}
							format={format}
							layoutType={layoutType}
							byline={article.byline}
							tags={article.tags}
							primaryDateline={article.webPublicationDateDisplay}
							secondaryDateline={
								article.webPublicationSecondaryDateDisplay
							}
							isCommentable={article.isCommentable}
							discussionApiUrl={article.config.discussionApiUrl}
							shortUrlId={article.config.shortUrlId}
							pageId={article.config.pageId}
						/>
					</Hide>
					<Hide until="leftCol">{articleMeta}</Hide>
				</>
			) : (
				articleMeta
			)}
		</GridItem>
	);
};
