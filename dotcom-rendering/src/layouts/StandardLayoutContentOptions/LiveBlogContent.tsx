import { css } from '@emotion/react';
import { from, space, until } from '@guardian/source/foundations';
import { Hide } from '@guardian/source/react-components';
import { StraightLines } from '@guardian/source-development-kitchen/react-components';
import { RightAdsPlaceholder } from '../../components/AdPlaceholder.apps';
import { AdSlot } from '../../components/AdSlot.web';
import { AffiliateDisclaimer } from '../../components/AffiliateProducts/AffiliateDisclaimer';
import { ArticleBody } from '../../components/ArticleBody';
import { ArticleContainer } from '../../components/ArticleContainer';
import { ArticleHeadline } from '../../components/ArticleHeadline';
import { ArticleLastUpdated } from '../../components/ArticleLastUpdated';
import { ArticleMetaApps } from '../../components/ArticleMeta.apps';
import { ArticleMeta } from '../../components/ArticleMeta.web';
import { ArticleTitle } from '../../components/ArticleTitle';
import { CricketMatchHeaderWrapper } from '../../components/CricketMatchHeaderWrapper.island';
import { CricketMiniMatchStatsWrapper } from '../../components/CricketMiniMatchStatsWrapper.island';
import { DecideLines } from '../../components/DecideLines';
import { FootballMatchHeaderWrapper } from '../../components/FootballMatchHeaderWrapper.island';
import { FootballMiniMatchStatsWrapper } from '../../components/FootballMiniMatchStatsWrapper.island';
import { GridItem } from '../../components/GridItem';
import { Island } from '../../components/Island';
import { KeyEventsCarousel } from '../../components/KeyEventsCarousel.island';
import { LiveblogGutterAskWrapper } from '../../components/LiveblogGutterAskWrapper.island';
import { Liveness } from '../../components/Liveness.island';
import { MainMedia } from '../../components/MainMedia';
import { MatchHeaderFallback } from '../../components/MatchHeaderFallback';
import { Pagination } from '../../components/Pagination';
import { RightColumn } from '../../components/RightColumn';
import { Section } from '../../components/Section';
import { Standfirst } from '../../components/Standfirst';
import { SubMeta } from '../../components/SubMeta';
import { ArticleDesign, type ArticleFormat } from '../../lib/articleFormat';
import { canRenderAds } from '../../lib/canRenderAds';
import { getContributionsServiceUrl } from '../../lib/contributions';
import { getZIndex } from '../../lib/getZIndex';
import { palette as themePalette } from '../../palette';
import type { ArticleDeprecated } from '../../types/article';
import type { PaginationType } from '../../types/liveBlog';
import type { RenderingTarget } from '../../types/renderingTarget';

/**
 * Id of the element that tab content (e.g. football / cricket scorecard) swaps in and out of.
 * NOTE: this now wraps only the blog itself. The post-article sections (story package,
 * onwards, comments, most viewed, merchandising) live in StandardLayout, outside it.
 */
const liveBlogAreaId = 'liveblog';

const HeadlineGrid = ({ children }: { children: React.ReactNode }) => (
	<div
		css={css`
			/* IE Fallback */
			display: flex;
			flex-direction: column;
			${until.desktop} {
				margin-left: 0px;
			}
			${from.desktop} {
				margin-left: 240px;
			}
			@supports (display: grid) {
				display: grid;
				width: 100%;
				margin-left: 0;
				grid-column-gap: 20px;
				/*
					Explanation of each unit of grid-template-columns
					Main content
					Right Column
				*/
				${from.desktop} {
					grid-template-columns: 220px 700px;
					grid-template-areas: 'title	headline';
				}
				${until.desktop} {
					grid-template-columns: 100%; /* Main content */
					grid-template-areas:
						'title'
						'headline';
				}
				${until.tablet} {
					grid-column-gap: 0px;
				}
			}
		`}
	>
		{children}
	</div>
);

const StandFirstGrid = ({ children }: { children: React.ReactNode }) => (
	<div
		css={css`
			/* IE Fallback */
			display: flex;
			flex-direction: column;
			${until.desktop} {
				margin-left: 0px;
			}
			${from.desktop} {
				margin-left: 240px;
			}
			@supports (display: grid) {
				display: grid;
				width: 100%;
				margin-left: 0;
				grid-column-gap: 20px;
				${until.desktop} {
					grid-template-columns: 100%; /* Main content */
					grid-template-areas:
						'standfirst'
						'lines'
						'meta';
					grid-column-gap: 0px;
				}
				${from.desktop} {
					grid-template-columns: 220px 620px;
					grid-template-areas: 'lastupdated standfirst';
				}
			}
		`}
	>
		{children}
	</div>
);

const LiveGrid = ({ children }: { children: React.ReactNode }) => (
	<div
		css={css`
			/* IE Fallback */
			display: flex;
			flex-direction: column;
			${until.desktop} {
				margin-left: 0px;
			}
			${from.desktop} {
				margin-left: 320px;
			}
			@supports (display: grid) {
				display: grid;
				width: 100%;
				margin-left: 0;
				grid-column-gap: 0px;

				/*
					Explanation of each unit of grid-template-columns
					Main content
					Right Column
				*/
				/* from desktop define fixed body width */
				${from.desktop} {
					grid-column-gap: 20px;
					grid-template-columns: 240px 700px;
					grid-template-areas:
						'info		media'
						'info		body';
				}
				/* from wide define fixed body width */
				${from.wide} {
					grid-column-gap: 20px;
					grid-template-columns: 240px 700px 300px;
					grid-template-areas:
						'info		media		right-column'
						'info		body		right-column';
				}
				/* until desktop define fixed body width */
				${until.desktop} {
					grid-template-columns: 100%; /* Main content */
					grid-template-areas:
						'media'
						'info'
						'body';
				}
			}
		`}
	>
		{children}
	</div>
);

const maxWidth = css`
	${from.desktop} {
		max-width: 700px;
	}
`;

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

const sidePaddingDesktop = css`
	${from.desktop} {
		padding-left: ${space[5]}px;
	}
`;

const bodyWrapper = css`
	position: relative;
	margin-bottom: ${space[3]}px;
	padding: ${space[3]}px;
	overflow: hidden;
	background-color: ${themePalette('--accordion-background')};

	${from.mobileLandscape} {
		padding: ${space[3]}px ${space[5]}px;
	}

	${from.desktop} {
		margin-bottom: 0;
		padding: 0;
		overflow: visible;
		background-color: transparent;
	}
`;

const footballMatchBodyWrapper = css`
	padding-top: 0;
	margin-top: 10px;
	border-top: 1px solid ${themePalette('--article-border')};
	${from.mobileLandscape} {
		padding-top: 0;
		margin-top: 0;
	}
	${from.desktop} {
		border-top: none;
	}
`;

interface Props {
	article: ArticleDeprecated;
	format: ArticleFormat;
	renderingTarget: RenderingTarget;
	serverTime?: number;
}

/**
 * Everything that sits inside <main> for a live blog, between the top ad and the
 * post-article sections: header, standfirst, key events and the blog grid.
 */
export const LiveBlogContent = ({
	article,
	format,
	renderingTarget,
	serverTime,
}: Props) => {
	const {
		config: { host },
	} = article;

	// Set a default pagination if it is missing from CAPI
	const pagination: PaginationType = article.pagination ?? {
		currentPage: 1,
		totalPages: 1,
	};

	const contributionsServiceUrl = getContributionsServiceUrl(article);

	const { branding } = article.commercialProperties[article.editionId];

	const footballMatchHeaderUrl =
		article.matchType === 'FootballMatchType'
			? article.matchHeaderUrl
			: undefined;

	const footballMatchStatsUrl =
		article.matchType === 'FootballMatchType'
			? article.matchStatsUrl
			: undefined;

	const cricketMatchStatsUrl =
		article.matchType === 'CricketMatchType'
			? article.matchStatsUrl
			: undefined;

	const hasKeyEvents = !!article.keyEvents.length;

	const renderAds = canRenderAds(article);

	const isWeb = renderingTarget === 'Web';
	const isApps = renderingTarget === 'Apps';

	const showComments = article.isCommentable && !article.config.isPaidContent;

	return (
		<>
			<Header
				renderingTarget={renderingTarget}
				format={format}
				article={article}
				liveBlogAreaId={liveBlogAreaId}
			/>

			{/* This element is used to replace the liveblog with the scorecard when the scorecard tab is clicked */}
			<div id={liveBlogAreaId}>
				<Section
					fullWidth={true}
					showTopBorder={false}
					backgroundColour={themePalette('--standfirst-background')}
					borderColour={themePalette('--standfirst-border')}
				>
					<StandFirstGrid>
						<GridItem area="standfirst">
							<Standfirst
								format={format}
								standfirst={article.standfirst}
							/>
						</GridItem>
						<GridItem area="lastupdated">
							<Hide until="desktop">
								{article.blocks[0]?.blockLastUpdated !==
									undefined && (
									<ArticleLastUpdated
										format={format}
										lastUpdated={
											article.blocks[0].blockLastUpdated
										}
									/>
								)}
							</Hide>
						</GridItem>

						<GridItem area="lines">
							<Hide from="desktop">
								<div
									css={[
										sidePaddingDesktop,
										isApps && stretchLines,
									]}
								>
									<DecideLines
										format={format}
										color={
											format.design ===
											ArticleDesign.LiveBlog
												? 'rgba(255, 255, 255, 0.4)'
												: undefined
										}
									/>
								</div>
							</Hide>
						</GridItem>
						<GridItem area="meta">
							<Hide from="desktop">
								{isApps && (
									<ArticleMetaApps
										format={format}
										byline={article.byline}
										tags={article.tags}
										primaryDateline={
											article.webPublicationDateDisplay
										}
										secondaryDateline={
											article.webPublicationSecondaryDateDisplay
										}
										isCommentable={showComments}
										discussionApiUrl={
											article.config.discussionApiUrl
										}
										shortUrlId={article.config.shortUrlId}
										pageId={article.pageId}
										headline={article.headline}
									></ArticleMetaApps>
								)}
								{isWeb && (
									<div css={sidePaddingDesktop}>
										<ArticleMeta
											branding={branding}
											format={format}
											pageId={article.pageId}
											webTitle={article.webTitle}
											byline={article.byline}
											tags={article.tags}
											primaryDateline={
												article.webPublicationDateDisplay
											}
											secondaryDateline={
												article.webPublicationSecondaryDateDisplay
											}
											isCommentable={showComments}
											discussionApiUrl={
												article.config.discussionApiUrl
											}
											shortUrlId={
												article.config.shortUrlId
											}
										/>
									</div>
								)}
							</Hide>
						</GridItem>
					</StandFirstGrid>
				</Section>
				{hasKeyEvents ? (
					<Section
						fullWidth={true}
						showTopBorder={false}
						backgroundColour={themePalette(
							'--key-event-background-desktop',
						)}
						borderColour={themePalette('--article-border')}
					>
						<Hide until={'desktop'}>
							<Island
								priority="feature"
								defer={{ until: 'visible' }}
							>
								<KeyEventsCarousel
									keyEvents={article.keyEvents}
									id={'key-events-carousel-desktop'}
									serverTime={serverTime}
									renderingTarget={renderingTarget}
								/>
							</Island>
						</Hide>
					</Section>
				) : null}
				<Section
					fullWidth={true}
					showTopBorder={false}
					borderColour={themePalette('--article-border')}
					backgroundColour={themePalette('--article-background')}
				>
					<Hide until="desktop">
						<div
							css={css`
								height: ${space[4]}px;
							`}
						/>
					</Hide>
				</Section>

				{/* This div is used to contain the Toast */}
				<div>
					{format.design === ArticleDesign.LiveBlog && (
						<>
							{/* The Toast component is inserted into this div using a Portal */}
							<div
								id="toast-root"
								css={css`
									position: sticky;
									top: 0;
									z-index: ${getZIndex('toast')};
									display: flex;
									justify-content: center;
								`}
							/>
							<Island
								priority="feature"
								defer={{ until: 'idle' }}
							>
								<Liveness
									pageId={article.pageId}
									webTitle={article.webTitle}
									ajaxUrl={article.config.ajaxUrl}
									enhanceTweetsSwitch={
										!!article.config.switches.enhanceTweets
									}
									onFirstPage={pagination.currentPage === 1}
									webURL={article.webURL}
									renderingTarget={renderingTarget}
									// We default to string here because the property is optional but we
									// know it will exist for all blogs
									mostRecentBlockId={
										article.mostRecentBlockId ?? ''
									}
									hasPinnedPost={!!article.pinnedPost}
								/>
							</Island>
						</>
					)}

					<Section
						fullWidth={true}
						showTopBorder={false}
						backgroundColour={themePalette('--article-background')}
						borderColour={themePalette('--article-border')}
						padSides={false}
					>
						<LiveGrid>
							<GridItem area="media">
								<div css={maxWidth}>
									<MainMedia
										format={format}
										elements={article.mainMediaElements}
										host={host}
										pageId={article.pageId}
										webTitle={article.webTitle}
										ajaxUrl={article.config.ajaxUrl}
										switches={article.config.switches}
										isSensitive={article.config.isSensitive}
										isAdFreeUser={article.isAdFreeUser}
										editionId={article.editionId}
										shouldHideAds={article.shouldHideAds}
										contentLayout="LiveblogLayout"
									/>
									{article.affiliateLinksDisclaimerRequired && (
										<AffiliateDisclaimer
											cssOverrides={css`
												margin: ${space[4]}px 0;
											`}
										/>
									)}
								</div>
							</GridItem>
							<GridItem area="info" element="aside">
								{/* Lines */}
								<Hide until="desktop">
									<div css={[maxWidth, sidePaddingDesktop]}>
										<DecideLines
											format={format}
											color={themePalette(
												'--straight-lines',
											)}
										/>
									</div>
								</Hide>
								{/* Meta */}
								<Hide until="desktop">
									<div css={[maxWidth, sidePaddingDesktop]}>
										<ArticleMeta
											branding={branding}
											format={format}
											pageId={article.pageId}
											webTitle={article.webTitle}
											byline={article.byline}
											tags={article.tags}
											primaryDateline={
												article.webPublicationDateDisplay
											}
											secondaryDateline={
												article.webPublicationSecondaryDateDisplay
											}
											isCommentable={showComments}
											discussionApiUrl={
												article.config.discussionApiUrl
											}
											shortUrlId={
												article.config.shortUrlId
											}
										/>
									</div>
								</Hide>

								{isWeb && (
									<Hide until="desktop">
										<Island
											priority="feature"
											defer={{ until: 'visible' }}
										>
											<LiveblogGutterAskWrapper
												shouldHideReaderRevenueOnArticle={
													article.shouldHideReaderRevenue
												}
												sectionId={article.sectionName}
												tags={article.tags}
												contributionsServiceUrl={
													contributionsServiceUrl
												}
												pageUrl={article.webURL}
												pageId={article.pageId}
											/>
										</Island>
									</Hide>
								)}
								<MiniMatchStats
									footballMatchStatsUrl={
										footballMatchStatsUrl
									}
									cricketMatchStatsUrl={cricketMatchStatsUrl}
								/>
							</GridItem>
							<GridItem area="body">
								<div
									id="maincontent"
									css={[
										bodyWrapper,
										!!footballMatchHeaderUrl &&
											footballMatchBodyWrapper,
									]}
								>
									<ArticleContainer format={format}>
										{pagination.currentPage !== 1 && (
											<Pagination
												currentPage={
													pagination.currentPage
												}
												totalPages={
													pagination.totalPages
												}
												newest={pagination.newest}
												oldest={pagination.oldest}
												newer={pagination.newer}
												older={pagination.older}
												renderingTarget={
													renderingTarget
												}
											/>
										)}
										<ArticleBody
											format={format}
											blocks={article.blocks}
											pinnedPost={article.pinnedPost}
											host={host}
											pageId={article.pageId}
											webTitle={article.webTitle}
											ajaxUrl={article.config.ajaxUrl}
											sectionId={article.config.section}
											switches={article.config.switches}
											isSensitive={
												article.config.isSensitive
											}
											isAdFreeUser={article.isAdFreeUser}
											shouldHideReaderRevenue={
												article.shouldHideReaderRevenue
											}
											tags={article.tags}
											isPaidContent={
												!!article.config.isPaidContent
											}
											contributionsServiceUrl={
												contributionsServiceUrl
											}
											contentType={article.contentType}
											isPreview={article.config.isPreview}
											idUrl={article.config.idUrl ?? ''}
											isDev={!!article.config.isDev}
											onFirstPage={
												pagination.currentPage === 1
											}
											keyEvents={article.keyEvents}
											keywordIds={
												article.config.keywordIds
											}
											lang={article.lang}
											isRightToLeftLang={
												article.isRightToLeftLang
											}
											editionId={article.editionId}
											shouldHideAds={
												article.shouldHideAds
											}
											serverTime={serverTime}
											idApiUrl={article.config.idApiUrl}
										/>
										{pagination.totalPages > 1 && (
											<Pagination
												currentPage={
													pagination.currentPage
												}
												totalPages={
													pagination.totalPages
												}
												newest={pagination.newest}
												oldest={pagination.oldest}
												newer={pagination.newer}
												older={pagination.older}
												renderingTarget={
													renderingTarget
												}
											/>
										)}
										<StraightLines
											data-print-layout="hide"
											count={4}
											color={themePalette(
												'--straight-lines',
											)}
											cssOverrides={css`
												display: block;
											`}
										/>
										<SubMeta
											format={format}
											subMetaKeywordLinks={
												article.subMetaKeywordLinks
											}
											subMetaSectionLinks={
												article.subMetaSectionLinks
											}
											pageId={article.pageId}
											webUrl={article.webURL}
											webTitle={article.webTitle}
											showBottomSocialButtons={
												article.showBottomSocialButtons &&
												renderingTarget === 'Web'
											}
										/>
									</ArticleContainer>
								</div>
							</GridItem>
							<GridItem area="right-column">
								<div
									css={css`
										height: 100%;
										${from.desktop} {
											/* above 980 */
											margin-left: 20px;
											margin-right: -20px;
											display: none;
										}
										${from.leftCol} {
											/* above 1140 */
											margin-left: 0px;
											margin-right: 0px;
										}
										${from.wide} {
											display: block;
											padding-bottom: 255px;
										}
									`}
								>
									<RightColumn showFrom="wide">
										{isWeb && renderAds && (
											<AdSlot
												position="right"
												display={format.display}
												isPaidContent={
													article.config.isPaidContent
												}
												shouldHideReaderRevenue={
													!!article.config
														.shouldHideReaderRevenue
												}
											/>
										)}

										{isApps && <RightAdsPlaceholder />}
									</RightColumn>
								</div>
							</GridItem>
						</LiveGrid>
					</Section>
				</div>
			</div>
		</>
	);
};

const MiniMatchStats = (props: {
	footballMatchStatsUrl: string | undefined;
	cricketMatchStatsUrl: string | undefined;
}) => {
	if (props.footballMatchStatsUrl) {
		return (
			<Island priority="feature" defer={{ until: 'visible' }}>
				<FootballMiniMatchStatsWrapper
					matchStatsUrl={props.footballMatchStatsUrl}
				/>
			</Island>
		);
	}

	if (props.cricketMatchStatsUrl) {
		return (
			<Island priority="feature" defer={{ until: 'visible' }}>
				<CricketMiniMatchStatsWrapper
					matchStatsUrl={props.cricketMatchStatsUrl}
				/>
			</Island>
		);
	}

	return null;
};

const Header = (props: {
	renderingTarget: RenderingTarget;
	format: ArticleFormat;
	article: ArticleDeprecated;
	liveBlogAreaId: string;
}) => {
	const footballMatchLeagueName = props.article.sectionLabel;
	const footballMatchLeagueUrl = `${props.article.guardianBaseURL}/${props.article.sectionUrl}`;
	const footballMatchHeaderUrl =
		props.article.matchType === 'FootballMatchType'
			? props.article.matchHeaderUrl
			: undefined;
	const cricketMatchHeaderUrl =
		props.article.matchType === 'CricketMatchType'
			? props.article.matchHeaderUrl
			: undefined;

	if (footballMatchHeaderUrl) {
		return (
			<>
				<noscript>
					<MatchHeaderFallback
						format={props.format}
						article={props.article}
					/>
				</noscript>
				<Island priority="feature" defer={{ until: 'visible' }}>
					<FootballMatchHeaderWrapper
						initialTab="live"
						leagueName={footballMatchLeagueName}
						leagueURL={footballMatchLeagueUrl}
						edition={props.article.editionId}
						matchHeaderURL={footballMatchHeaderUrl}
						renderingTarget={props.renderingTarget}
						article={props.article}
						format={props.format}
						baseUrl={props.article.guardianBaseURL}
					/>
				</Island>
			</>
		);
	}

	if (cricketMatchHeaderUrl) {
		return (
			<>
				<noscript>
					<MatchHeaderFallback
						format={props.format}
						article={props.article}
					/>
				</noscript>
				<Island priority="feature" defer={{ until: 'visible' }}>
					<CricketMatchHeaderWrapper
						tabContentId={props.liveBlogAreaId}
						selectedTab={'live'}
						edition={props.article.editionId}
						matchHeaderURL={cricketMatchHeaderUrl}
						article={props.article}
						format={props.format}
						renderingTarget={props.renderingTarget}
					/>
				</Island>
			</>
		);
	}

	return (
		<Section
			fullWidth={true}
			showTopBorder={false}
			backgroundColour={themePalette('--headline-blog-background')}
			borderColour={themePalette('--headline-border')}
		>
			<HeadlineGrid>
				<GridItem area="title">
					<ArticleTitle
						format={props.format}
						tags={props.article.tags}
						sectionLabel={props.article.sectionLabel}
						sectionUrl={props.article.sectionUrl}
						guardianBaseURL={props.article.guardianBaseURL}
					/>
				</GridItem>
				<GridItem area="headline">
					<div css={maxWidth}>
						{!footballMatchHeaderUrl && (
							<ArticleHeadline
								format={props.format}
								headlineString={props.article.headline}
								tags={props.article.tags}
								byline={props.article.byline}
								webPublicationDateDeprecated={
									props.article.webPublicationDateDeprecated
								}
								starRating={props.article.starRating}
							/>
						)}
					</div>
				</GridItem>
			</HeadlineGrid>
		</Section>
	);
};
