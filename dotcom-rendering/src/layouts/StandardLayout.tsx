import { css, Global } from '@emotion/react';
import { palette as sourcePalette } from '@guardian/source/foundations';
import { Hide } from '@guardian/source/react-components';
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
import { hasFilterTag } from '../lib/theFilter';
import { worldCupTagId } from '../lib/worldCup2026';
import type { NavType } from '../model/extract-nav';
import { palette as themePalette } from '../palette';
import type { ArticleDeprecated } from '../types/article';
import type { RenderingTarget } from '../types/renderingTarget';
import { getLayoutType, getMainMediaInfo } from './lib/articleArrangements';
import { pageSkinContainer } from './lib/pageSkin';
import { BannerWrapper, Stuck } from './lib/stickiness';
import { InteractiveArticleGridDeprecated } from './StandardLayoutContentOptions/InteractiveArticleGridDeprecated';
import { LiveBlogContent } from './StandardLayoutContentOptions/LiveBlogContent';
import { StandardLayoutArticleGrid } from './StandardLayoutContentOptions/StandardLayoutArticleGrid';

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

export const StandardLayout = (props: WebProps | AppProps) => {
	const { article, format, renderingTarget, serverTime } = props;
	const {
		config: { isPaidContent, host, hasSurveyAd, hasLiveBlogTopAd },
		editionId,
	} = article;

	const isWeb = renderingTarget === 'Web';
	const isApps = renderingTarget === 'Apps';

	const isLiveBlog =
		format.design === ArticleDesign.LiveBlog ||
		format.design === ArticleDesign.DeadBlog;

	const contentLayoutName = isLiveBlog
		? 'LiveLayout'
		: `${ArticleDisplay[format.display]}Layout`;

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

	const showComments = article.isCommentable && !isPaidContent;

	const contributionsServiceUrl = getContributionsServiceUrl(article);

	const isLabs = format.theme === ArticleSpecial.Labs;

	const isWorldCup2026 = article.tags.some((tag) => tag.id === worldCupTagId);

	const isFilterArticle = hasFilterTag(article.tags);

	const renderAds = canRenderAds(article);
	const hasPageSkin =
		isWeb &&
		renderAds &&
		!isLiveBlog &&
		(article.config.hasPageSkin ?? false);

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
								element={isLiveBlog ? 'aside' : undefined}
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
							isInteractive
						}
						hasPageSkin={hasPageSkin}
						hasPageSkinContentSelfConstrain={!isLiveBlog}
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

			{/* Live blogs render this inside <main>, below */}
			{!isLiveBlog && (
				<DirectoryPageNavIsland
					pageId={article.pageId}
					pageTags={article.tags}
				/>
			)}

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
				{isLiveBlog && (
					<DirectoryPageNavIsland
						pageId={article.pageId}
						pageTags={article.tags}
					/>
				)}

				{isLiveBlog && isWeb && renderAds && hasLiveBlogTopAd && (
					<Hide from="tablet">
						<Section
							fullWidth={true}
							padSides={false}
							showTopBorder={false}
							showSideBorders={false}
							backgroundColour={sourcePalette.neutral[97]}
							element="aside"
						>
							<AdSlot
								position="liveblog-top"
								display={format.display}
							/>
						</Section>
					</Hide>
				)}

				{isApps && renderAds && (
					<Island priority="critical">
						<AdPortals
							rightAlignFrom={isLiveBlog ? 'wide' : undefined}
						/>
					</Island>
				)}

				{isLiveBlog ? (
					<LiveBlogContent
						article={article}
						format={format}
						renderingTarget={renderingTarget}
						serverTime={serverTime}
					/>
				) : (
					// This element is used to replace the article with the scorecard when the scorecard tab is clicked
					<div id="article">
						{isLegacyInteractive ? (
							<InteractiveArticleGridDeprecated {...props} />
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
				)}

				{isWeb && renderAds && (!isLabs || isLiveBlog) && (
					<Section
						fullWidth={true}
						padSides={false}
						showTopBorder={isLiveBlog}
						showSideBorders={false}
						backgroundColour={themePalette('--ad-background')}
						shouldCenter={isLiveBlog ? false : undefined}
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
							isLiveBlog
								? '--article-background'
								: '--article-section-background',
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
								leftColSize={isLiveBlog ? 'wide' : 'compact'}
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
						showTopBorder={isLiveBlog ? false : undefined}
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
						leftColSize={isLiveBlog ? 'wide' : undefined}
						backgroundColour={themePalette(
							'--article-section-background',
						)}
						borderColour={themePalette('--article-border')}
						fontColour={
							isLiveBlog
								? themePalette('--article-section-title')
								: undefined
						}
					>
						<MostViewedFooterLayout
							renderAds={isWeb && renderAds}
							isLiveblog={isLiveBlog || undefined}
						>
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

				{isWeb && renderAds && (!isLabs || isLiveBlog) && (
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
					{/* Mount point for the sign-in gate portal: live blog bodies
					    render through LiveBlogRenderer, which provides no slot */}
					{isLiveBlog && (
						<div id="sign-in-gate" data-print-layout="hide" />
					)}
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
						backgroundColour={themePalette(
							isLiveBlog
								? '--apps-footer-background'
								: '--ad-background',
						)}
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
