import { css, Global } from '@emotion/react';
import {
	from,
	palette as sourcePalette,
	until,
} from '@guardian/source/foundations';
import { AdPortals } from '../components/AdPortals.island';
import { AdSlot, MobileStickyContainer } from '../components/AdSlot.web';
import { AppsFooter } from '../components/AppsFooter.island';
import { Carousel } from '../components/Carousel.island';
import { CricketMatchHeaderWrapper } from '../components/CricketMatchHeaderWrapper.island';
import { DirectoryPageNavIsland } from '../components/DirectoryPageNavIsland';
import { DiscussionLayout } from '../components/DiscussionLayout';
import { FootballMatchHeaderWrapper } from '../components/FootballMatchHeaderWrapper.island';
import { Footer } from '../components/Footer';
import { HeaderAdSlot } from '../components/HeaderAdSlot';
import { InteractivesDisableArticleSwipeInApps } from '../components/InteractivesDisableArticleSwipe.island';
import { InteractivesNativePlatformWrapper } from '../components/InteractivesNativePlatformWrapper.island';
import { InteractivesScrollbarWidth } from '../components/InteractivesScrollbarWidth.island';
import { Island } from '../components/Island';
import { LabsHeader } from '../components/LabsHeader';
import { Masthead } from '../components/Masthead/Masthead';
import { MatchHeaderFallback } from '../components/MatchHeaderFallback';
import { MostViewedFooterData } from '../components/MostViewedFooterData.island';
import { MostViewedFooterLayout } from '../components/MostViewedFooterLayout';
import { OnwardsUpper } from '../components/OnwardsUpper.island';
import { Section } from '../components/Section';
import { StickyBottomBanner } from '../components/StickyBottomBanner.island';
import {
	ArticleDesign,
	ArticleDisplay,
	type ArticleFormat,
	ArticleSpecial,
} from '../lib/articleFormat';
import { canRenderAds } from '../lib/canRenderAds';
import { getContributionsServiceUrl } from '../lib/contributions';
import { decideStoryPackageTrails } from '../lib/decideTrail';
import type { EditionId } from '../lib/edition';
import { renderElement } from '../lib/renderElement';
import { hasFilterTag } from '../lib/theFilter';
import { worldCupTagId } from '../lib/worldCup2026';
import type { NavType } from '../model/extract-nav';
import { palette as themePalette } from '../palette';
import type { ArticleDeprecated } from '../types/article';
import type { Switches } from '../types/config';
import type { FEElement } from '../types/content';
import type { RenderingTarget } from '../types/renderingTarget';
import { InteractiveArticleGridDeprecated } from './interactives/InteractiveArticleGridDeprecated';
import { getLayoutType, getMainMediaInfo } from './lib/articleArrangements';
import { pageSkinContainer } from './lib/pageSkin';
import { BannerWrapper, Stuck } from './lib/stickiness';
import { StandardLayoutArticleGrid } from './StandardLayoutArticleGrid';

interface Props {
	article: ArticleDeprecated;
	format: ArticleFormat;
	renderingTarget: RenderingTarget;
	serverTime?: number;
}

interface WebProps extends Props {
	NAV: NavType;
	renderingTarget: 'Web';
}

interface AppProps extends Props {
	renderingTarget: 'Apps';
}

type RendererProps = {
	format: ArticleFormat;
	elements: FEElement[];
	host?: string;
	pageId: string;
	webTitle: string;
	ajaxUrl: string;
	isAdFreeUser: boolean;
	isSensitive: boolean;
	switches: Switches;
	editionId: EditionId;
	shouldHideAds: boolean;
};

const Renderer = ({
	format,
	elements,
	host,
	pageId,
	webTitle,
	ajaxUrl,
	isAdFreeUser,
	isSensitive,
	switches,
	editionId,
	shouldHideAds,
}: RendererProps) => {
	// const cleanedElements = elements.map(element =>
	//     'html' in element ? { ...element, html: clean(element.html) } : element,
	// );
	// ^^ Until we decide where to do the "isomorphism split" in this this code is not safe here.
	//    But should be soon.
	const output = elements.map((element, index) => {
		const el = renderElement({
			format,
			element,
			host,
			index,
			isMainMedia: false,
			pageId,
			webTitle,
			ajaxUrl,
			isAdFreeUser,
			isSensitive,
			switches,
			editionId,
			shouldHideAds,
		});

		switch (element._type) {
			// Here we think it makes sense not to wrap every `p` inside a `figure`
			case 'model.dotcomrendering.pageElements.InteractiveBlockElement':
			case 'model.dotcomrendering.pageElements.TextBlockElement':
				return el;

			default:
				return (
					<figure
						id={
							'elementId' in element
								? element.elementId
								: undefined
						}
						key={index}
					>
						{el}
					</figure>
				);
		}
	});

	const adStyles = css`
		${from.tablet} {
			.mobile-only .ad-slot {
				display: none;
			}
		}
		${until.tablet} {
			.hide-until-tablet .ad-slot {
				display: none;
			}
		}
	`;

	return <div css={adStyles}>{output}</div>;
};

export const StandardLayout = (props: WebProps | AppProps) => {
	const { article, format, renderingTarget, serverTime } = props;
	const {
		config: { isPaidContent, host, hasSurveyAd },
		editionId,
	} = article;

	const isWeb = renderingTarget === 'Web';
	const isApps = renderingTarget === 'Apps';

	const contentLayoutName = `${ArticleDisplay[format.display]}Layout`;

	// TODO:
	// 1) Read 'forceEpic' value from URL parameter and use it to force the slot to render
	// 2) Otherwise, ensure slot only renders if `article.config.shouldHideReaderRevenue` equals false.

	const footballMatchStatsUrl =
		article.matchType === 'FootballMatchType'
			? article.matchStatsUrl
			: undefined;

	const isFootballMatchReport =
		format.design === ArticleDesign.MatchReport && !!footballMatchStatsUrl;

	const cricketMatchHeaderUrl =
		article.matchType == 'CricketMatchType'
			? article.matchHeaderUrl
			: undefined;

	const isCricketMatchReport =
		format.design === ArticleDesign.MatchReport && !!cricketMatchHeaderUrl;

	const interactiveLayoutSwitchoverDate = new Date('2026-10-21T00:00:00Z');
	const firstPublicationDate = new Date(
		article.firstPublicationDate ?? article.webPublicationDate,
	);
	const isInteractive = format.design === ArticleDesign.Interactive;
	const isLegacyInteractive =
		firstPublicationDate < interactiveLayoutSwitchoverDate && isInteractive;
	const isFullPageInteractive =
		format.design === ArticleDesign.FullPageInteractive;

	const showComments = article.isCommentable && !isPaidContent;

	const contributionsServiceUrl = getContributionsServiceUrl(article);

	const isLabs = format.theme === ArticleSpecial.Labs;

	const isWorldCup2026 = article.tags.some((tag) => tag.id === worldCupTagId);

	const isFilterArticle = hasFilterTag(article.tags);

	const renderAds = canRenderAds(article);
	const hasPageSkin =
		isWeb && renderAds && (article.config.hasPageSkin ?? false);

	const { mainMediaAspectRatio, mainMediaOrientation } =
		getMainMediaInfo(article);
	const layoutType = getLayoutType(format, mainMediaOrientation);

	return (
		<>
			{hasPageSkin && (
				<Global
					styles={css`
						html,
						body {
							overflow-x: clip;
						}
					`}
				/>
			)}
			{isInteractive && (
				<>
					<InteractivesScrollbarWidth />
					{isApps && (
						<>
							<Island priority="critical">
								<InteractivesNativePlatformWrapper />
							</Island>
							<Island priority="critical">
								<InteractivesDisableArticleSwipeInApps />
							</Island>
						</>
					)}
				</>
			)}

			{isWeb && (
				<div data-print-layout="hide" id="bannerandheader">
					{renderAds && layoutType !== 'immersiveLandscape' && (
						<Stuck>
							<Section
								fullWidth={true}
								showTopBorder={false}
								showSideBorders={false}
								padSides={false}
								shouldCenter={false}
							>
								<HeaderAdSlot />
							</Section>
						</Stuck>
					)}
					{hasPageSkin && (
						<AdSlot
							data-print-layout="hide"
							position="pageskin"
							display={format.display}
							hasPageskin={hasPageSkin}
						/>
					)}
					<Masthead
						nav={props.NAV}
						editionId={article.editionId}
						idUrl={article.config.idUrl}
						mmaUrl={article.config.mmaUrl}
						discussionApiUrl={article.config.discussionApiUrl}
						idApiUrl={article.config.idApiUrl}
						contributionsServiceUrl={contributionsServiceUrl}
						showSubNav={
							format.display !== ArticleDisplay.Immersive &&
							!isLabs &&
							!isInteractive &&
							!isWorldCup2026 &&
							!props.NAV.customSubNav
						}
						customSubnav={
							props.NAV.customSubNav && {
								data: props.NAV.customSubNav,
								renderingPage: 'article',
							}
						}
						showSlimNav={
							(format.display === ArticleDisplay.Immersive &&
								!isFilterArticle) ||
							isInteractive ||
							isFullPageInteractive
						}
						hasPageSkin={hasPageSkin}
						hasPageSkinContentSelfConstrain={true}
						pageId={article.pageId}
						tagIds={article.tags.map((tag) => tag.id)}
						sectionId={article.config.section}
						contentType={article.contentType}
						canonicalUrl={article.canonicalUrl}
					/>
				</div>
			)}

			{format.theme === ArticleSpecial.Labs && (
				<Stuck zIndex="subNavBanner">
					<Section
						fullWidth={true}
						showTopBorder={false}
						backgroundColour={sourcePalette.labs[100]}
						borderColour={sourcePalette.neutral[60]}
						sectionId="labs-header"
						element="aside"
						hasPageSkin={hasPageSkin}
					>
						<LabsHeader
							editionId={editionId}
							textColour={sourcePalette.neutral[100]}
							backgroundColour={sourcePalette.labs[100]}
						/>
					</Section>
				</Stuck>
			)}
			<DirectoryPageNavIsland
				pageId={article.pageId}
				pageTags={article.tags}
			/>

			<MatchHeaderContainer
				isFootballMatchReport={isFootballMatchReport}
				isCricketMatchReport={isCricketMatchReport}
				renderingTarget={renderingTarget}
				article={article}
				format={format}
			/>

			{isWeb && renderAds && hasSurveyAd && (
				<AdSlot position="survey" display={format.display} />
			)}

			<main
				data-layout={contentLayoutName}
				css={hasPageSkin && pageSkinContainer}
			>
				{isApps && renderAds && (
					<Island priority="critical">
						<AdPortals />
					</Island>
				)}

				{/* This element is used to replace the article with the scorecard when the scorecard tab is clicked */}
				<div id="article">
					{isLegacyInteractive ? (
						<InteractiveArticleGridDeprecated {...props} />
					) : isFullPageInteractive ? (
						<Renderer
							format={format}
							elements={
								article.blocks[0]
									? article.blocks[0].elements
									: []
							}
							host={host}
							pageId={article.pageId}
							webTitle={article.webTitle}
							ajaxUrl={article.config.ajaxUrl}
							switches={article.config.switches}
							isAdFreeUser={article.isAdFreeUser}
							isSensitive={article.config.isSensitive}
							editionId={article.editionId}
							shouldHideAds={article.shouldHideAds}
						/>
					) : (
						<StandardLayoutArticleGrid
							article={article}
							format={format}
							renderingTarget={renderingTarget}
							layoutType={layoutType}
							mainMediaAspectRatio={mainMediaAspectRatio}
							hasPageSkin={hasPageSkin}
						/>
					)}
				</div>

				{isWeb && renderAds && !isLabs && (
					<Section
						fullWidth={true}
						padSides={false}
						showTopBorder={false}
						showSideBorders={false}
						backgroundColour={themePalette('--ad-background')}
						element="aside"
					>
						<AdSlot
							data-print-layout="hide"
							position="merchandising-high"
							display={format.display}
						/>
					</Section>
				)}

				{article.storyPackage && (
					<Section
						fullWidth={true}
						backgroundColour={themePalette(
							'--article-section-background',
						)}
						borderColour={themePalette('--article-border')}
					>
						<Island priority="feature" defer={{ until: 'visible' }}>
							<Carousel
								heading={article.storyPackage.heading}
								trails={decideStoryPackageTrails(
									article.storyPackage.trails,
									article.webURL,
								)}
								onwardsSource="more-on-this-story"
								format={format}
								leftColSize={'compact'}
								discussionApiUrl={
									article.config.discussionApiUrl
								}
								serverTime={serverTime}
								renderingTarget={renderingTarget}
							/>
						</Island>
					</Section>
				)}

				{!(format.design === ArticleDesign.Picture && isApps) && (
					<Island priority="feature" defer={{ until: 'visible' }}>
						<OnwardsUpper
							ajaxUrl={article.config.ajaxUrl}
							hasRelated={article.hasRelated}
							hasStoryPackage={article.hasStoryPackage}
							isAdFreeUser={article.isAdFreeUser}
							pageId={article.pageId}
							isPaidContent={!!article.config.isPaidContent}
							showRelatedContent={
								article.config.showRelatedContent
							}
							keywordIds={article.config.keywordIds}
							contentType={article.contentType}
							tags={article.tags}
							format={format}
							pillar={format.theme}
							editionId={article.editionId}
							shortUrlId={article.config.shortUrlId}
							discussionApiUrl={article.config.discussionApiUrl}
							serverTime={serverTime}
							renderingTarget={renderingTarget}
							webURL={article.webURL}
						/>
					</Island>
				)}
				{showComments && (
					<Section
						fullWidth={true}
						sectionId="comments"
						element="section"
						backgroundColour={themePalette(
							'--discussion-section-background',
						)}
						borderColour={themePalette('--article-border')}
						fontColour={themePalette('--discussion-text')}
					>
						<DiscussionLayout
							discussionApiUrl={article.config.discussionApiUrl}
							shortUrlId={article.config.shortUrlId}
							format={format}
							discussionD2Uid={article.config.discussionD2Uid}
							discussionApiClientHeader={
								article.config.discussionApiClientHeader
							}
							enableDiscussionSwitch={
								!!article.config.switches.enableDiscussionSwitch
							}
							isAdFreeUser={article.isAdFreeUser}
							shouldHideAds={article.shouldHideAds}
							idApiUrl={article.config.idApiUrl}
						/>
					</Section>
				)}

				{!isPaidContent && (
					<Section
						title="Most viewed"
						padContent={false}
						verticalMargins={false}
						element="aside"
						data-link-name="most-popular"
						data-component="most-popular"
						backgroundColour={themePalette(
							'--article-section-background',
						)}
						borderColour={themePalette('--article-border')}
					>
						<MostViewedFooterLayout renderAds={isWeb && renderAds}>
							<Island
								priority="feature"
								defer={{ until: 'visible' }}
							>
								<MostViewedFooterData
									sectionId={article.config.section}
									ajaxUrl={article.config.ajaxUrl}
									edition={article.editionId}
								/>
							</Island>
						</MostViewedFooterLayout>
					</Section>
				)}

				{isWeb && renderAds && !isLabs && (
					<Section
						fullWidth={true}
						padSides={false}
						showTopBorder={false}
						showSideBorders={false}
						backgroundColour={themePalette('--ad-background')}
						element="aside"
					>
						<AdSlot
							position="merchandising"
							display={format.display}
						/>
					</Section>
				)}
			</main>
			{isWeb && (
				<>
					<Section
						fullWidth={true}
						padSides={false}
						backgroundColour={sourcePalette.brand[400]}
						borderColour={sourcePalette.brand[600]}
						showSideBorders={false}
						element="footer"
						hasPageSkin={hasPageSkin}
					>
						<Footer
							pageFooter={article.pageFooter}
							selectedPillar={props.NAV.selectedPillar}
							pillars={props.NAV.pillars}
							urls={article.nav.readerRevenueLinks.footer}
							editionId={article.editionId}
						/>
					</Section>
					<BannerWrapper data-print-layout="hide">
						<Island priority="feature" defer={{ until: 'idle' }}>
							<StickyBottomBanner
								contentType={article.contentType}
								contributionsServiceUrl={
									contributionsServiceUrl
								}
								idApiUrl={article.config.idApiUrl}
								isMinuteArticle={
									article.pageType.isMinuteArticle
								}
								isPaidContent={article.pageType.isPaidContent}
								isPreview={!!article.config.isPreview}
								isSensitive={article.config.isSensitive}
								pageId={article.pageId}
								sectionId={article.config.section}
								shouldHideReaderRevenue={
									article.shouldHideReaderRevenue
								}
								remoteBannerSwitch={
									!!article.config.switches.remoteBanner
								}
								tags={article.tags}
								host={host}
							/>
						</Island>
					</BannerWrapper>
					{renderAds && (
						<MobileStickyContainer data-print-layout="hide" />
					)}
				</>
			)}

			{isApps && (
				<>
					<Section
						fullWidth={true}
						backgroundColour={themePalette('--ad-background')}
						borderColour={themePalette('--article-border')}
						padSides={false}
						showSideBorders={false}
						element="footer"
					>
						<Island priority="critical">
							<AppsFooter />
						</Island>
					</Section>
				</>
			)}
		</>
	);
};

const MatchHeaderContainer = ({
	isFootballMatchReport,
	isCricketMatchReport,
	renderingTarget,
	article,
	format,
}: {
	isFootballMatchReport: boolean;
	isCricketMatchReport: boolean;
	renderingTarget: RenderingTarget;
	article: ArticleDeprecated;
	format: ArticleFormat;
}) => {
	const footballMatchHeaderUrl =
		article.matchType === 'FootballMatchType'
			? article.matchHeaderUrl
			: undefined;

	const footballMatchLeagueName = article.sectionLabel;
	const footballMatchLeagueUrl = `${article.guardianBaseURL}/${article.sectionUrl}`;

	const cricketMatchHeaderUrl =
		article.matchType === 'CricketMatchType'
			? article.matchHeaderUrl
			: undefined;

	const isApps = renderingTarget === 'Apps';

	if (isFootballMatchReport && footballMatchHeaderUrl) {
		return (
			<>
				<noscript>
					<MatchHeaderFallback format={format} article={article} />
				</noscript>
				<Island priority="feature" defer={{ until: 'visible' }}>
					<FootballMatchHeaderWrapper
						initialTab="report"
						leagueName={footballMatchLeagueName}
						leagueURL={footballMatchLeagueUrl}
						edition={article.editionId}
						matchHeaderURL={footballMatchHeaderUrl}
						renderingTarget={renderingTarget}
						article={article}
						format={format}
						baseUrl={article.guardianBaseURL}
					/>
				</Island>
			</>
		);
	}

	if (!isApps && cricketMatchHeaderUrl && isCricketMatchReport) {
		return (
			<>
				<noscript>
					<MatchHeaderFallback format={format} article={article} />
				</noscript>
				<Island priority="feature" defer={{ until: 'visible' }}>
					<CricketMatchHeaderWrapper
						selectedTab={'report'}
						edition={article.editionId}
						matchHeaderURL={cricketMatchHeaderUrl}
						tabContentId={'article'}
						article={article}
						format={format}
						renderingTarget={renderingTarget}
					/>
				</Island>
			</>
		);
	}

	return null;
};
