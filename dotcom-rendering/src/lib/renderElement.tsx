import { space } from '@guardian/source/foundations';
import { AdPlaceholder } from '../components/AdPlaceholder.apps';
import { ProductElement } from '../components/AffiliateProducts/ProductElement';
import { AudioAtomWrapper } from '../components/AudioAtomWrapper.island';
import { AudioPlayer } from '../components/AudioPlayer/AudioPlayer';
import { BlockquoteBlockComponent } from '../components/BlockquoteBlockComponent';
import { CalloutBlockComponent } from '../components/CalloutBlockComponent.island';
import { CalloutEmbedBlockComponent } from '../components/CalloutEmbedBlockComponent.island';
import { CaptionBlockComponent } from '../components/CaptionBlockComponent';
import { CartoonComponent } from '../components/CartoonComponent';
import { ChartAtom } from '../components/ChartAtom.island';
import { CodeBlockComponent } from '../components/CodeBlockComponent';
import { CommentBlockComponent } from '../components/CommentBlockComponent';
import { CrosswordComponent } from '../components/CrosswordComponent.island';
import { DividerBlockComponent } from '../components/DividerBlockComponent';
import { DocumentBlockComponent } from '../components/DocumentBlockComponent.island';
import { ElectionTrackerWrapper } from '../components/ElectionTrackerWrapper.island';
import { EmailSignUpWrapper } from '../components/EmailSignUpWrapper.island';
import { EmbedBlockComponent } from '../components/EmbedBlockComponent.island';
import { ExplainerAtom } from '../components/ExplainerAtom';
import { Figure } from '../components/Figure';
import { GuideAtomWrapper } from '../components/GuideAtomWrapper.island';
import { GuVideoBlockComponent } from '../components/GuVideoBlockComponent';
import { HighlightBlockComponent } from '../components/HighlightBlockComponent';
import { HostedEmbedBlockComponent } from '../components/HostedEmbedBlockComponent';
import { ImageBlockComponent } from '../components/ImageBlockComponent';
import { InstagramBlockComponent } from '../components/InstagramBlockComponent.island';
import { InteractiveAtom } from '../components/InteractiveAtom';
import { InteractiveBlockComponent } from '../components/InteractiveBlockComponent.island';
import { InteractiveContentsBlockComponent } from '../components/InteractiveContentsBlockComponent.island';
import { InteractiveLayoutAtom } from '../components/InteractiveLayoutAtom';
import { Island } from '../components/Island';
import { ItemLinkBlockElement } from '../components/ItemLinkBlockElement';
import { KeyTakeaways } from '../components/KeyTakeaways';
import { KnowledgeQuizAtom } from '../components/KnowledgeQuizAtom.island';
import { LinkBlockComponent } from '../components/LinkBlockComponent';
import { MainMediaEmbedBlockComponent } from '../components/MainMediaEmbedBlockComponent';
import { MapEmbedBlockComponent } from '../components/MapEmbedBlockComponent.island';
import { MiniProfiles } from '../components/MiniProfiles';
import { MultiBylines } from '../components/MultiBylines';
import { MultiImageBlockComponent } from '../components/MultiImageBlockComponent';
import { NumberedTitleBlockComponent } from '../components/NumberedTitleBlockComponent';
import { PersonalityQuizAtom } from '../components/PersonalityQuizAtom.island';
import { ProductSummary } from '../components/ProductSummary.island';
import { ProfileAtomWrapper } from '../components/ProfileAtomWrapper.island';
import { PullQuoteBlockComponent } from '../components/PullQuoteBlockComponent';
import { QandaAtom } from '../components/QandaAtom.island';
import { QAndAExplainers } from '../components/QAndAExplainers';
import { ReporterCalloutBlockComponent } from '../components/ReporterCalloutBlockComponent.island';
import { RichLinkComponent } from '../components/RichLinkComponent.island';
import { SelfHostedVideoInArticle } from '../components/SelfHostedVideoInArticle';
import { SoundcloudBlockComponent } from '../components/SoundcloudBlockComponent';
import { SpotifyBlockComponent } from '../components/SpotifyBlockComponent.island';
import { StarRatingBlockComponent } from '../components/StarRatingBlockComponent';
import { SubheadingBlockComponent } from '../components/SubheadingBlockComponent';
import { TableBlockComponent } from '../components/TableBlockComponent';
import { TextBlockComponent } from '../components/TextBlockComponent';
import { Timeline } from '../components/Timeline';
import { TimelineAtom } from '../components/TimelineAtom.island';
import { TweetBlockComponent } from '../components/TweetBlockComponent.island';
import { UnsafeEmbedBlockComponent } from '../components/UnsafeEmbedBlockComponent.island';
import { VideoAtom } from '../components/VideoAtom';
import { VideoFacebookBlockComponent } from '../components/VideoFacebookBlockComponent.island';
import { VimeoBlockComponent } from '../components/VimeoBlockComponent';
import { VineBlockComponent } from '../components/VineBlockComponent.island';
import {
	WitnessImageBlockComponent,
	WitnessTextBlockComponent,
	WitnessVideoBlockComponent,
} from '../components/WitnessBlockComponent';
import { YoutubeBlockComponent } from '../components/YoutubeBlockComponent.island';
import { YoutubeEmbedBlockComponent } from '../components/YoutubeEmbedBlockComponent';
import type { LayoutType } from '../layouts/lib/articleArrangements';
import {
	interactiveLegacyFigureClasses,
	isInteractive,
} from '../layouts/lib/interactiveLegacyStyling';
import type { Switches } from '../types/config';
import type { FEElement, RoleType, StarRating } from '../types/content';
import type { AspectRatio } from '../types/front';
import {
	ArticleDesign,
	type ArticleFormat,
	isHostedContentDesign,
} from './articleFormat';
import type { EditionId } from './edition';
import { getLargestImageSize } from './image';
import { normaliseAtomCustomData } from './normaliseAtomCustomData';

type Props = {
	format: ArticleFormat;
	element: FEElement;
	host?: string;
	index: number;
	isMainMedia: boolean;
	hideCaption?: boolean;
	starRating?: StarRating;
	pageId: string;
	webTitle: string;
	ajaxUrl: string;
	isAdFreeUser: boolean;
	isSensitive: boolean;
	switches: Switches;
	isPinnedPost?: boolean;
	editionId: EditionId;
	forceDropCap?: 'on' | 'off';
	isTimeline?: boolean;
	totalElements?: number;
	isListElement?: boolean;
	isSectionedMiniProfilesArticle?: boolean;
	shouldHideAds: boolean;
	contentType?: string;
	contentLayout?: string;
	articleArrangement?: LayoutType;
	idApiUrl?: string;
	mobileAspectRatio?: AspectRatio;
};

// updateRole modifies the role of an element in a way appropriate for most
// article types.
const updateRole = (el: FEElement, format: ArticleFormat): FEElement => {
	const isBlog =
		format.design === ArticleDesign.LiveBlog ||
		format.design === ArticleDesign.DeadBlog;

	switch (el._type) {
		case 'model.dotcomrendering.pageElements.ImageBlockElement':
			if (isBlog && el.role !== 'thumbnail') {
				el.role = 'inline';
			}

			return el;
		case 'model.dotcomrendering.pageElements.RichLinkBlockElement':
			if (isBlog) {
				el.role = 'inline';
			} else {
				el.role = 'richLink';
			}

			return el;
		case 'model.dotcomrendering.pageElements.ProductBlockElement':
			return {
				...el,
				content: el.content.map((nestedElement) =>
					'role' in nestedElement
						? { ...nestedElement, role: 'inline' }
						: nestedElement,
				),
			};
		default:
			if (isBlog && 'role' in el) {
				el.role = 'inline';
			}
			return el;
	}
};

// renderElement converts a Frontend element to JSX. A boolean 'ok' flag is returned
// along with the element to indicate if the element is null, in which case
// callers can e.g. avoid further work/wrapping as required. Unfortunately,
// there is no straightforward way to tell if a React element is null by direct
// inspection.
export const renderElement = ({
	format,
	element,
	host,
	index,
	hideCaption,
	isMainMedia,
	starRating,
	pageId,
	webTitle,
	ajaxUrl,
	isAdFreeUser,
	switches,
	isSensitive,
	isPinnedPost,
	editionId,
	forceDropCap,
	isTimeline = false,
	totalElements = 0,
	isListElement = false,
	isSectionedMiniProfilesArticle = false,
	shouldHideAds,
	contentType,
	contentLayout,
	articleArrangement,
	idApiUrl,
	mobileAspectRatio,
}: Props) => {
	const isBlog =
		format.design === ArticleDesign.LiveBlog ||
		format.design === ArticleDesign.DeadBlog;

	const renderAds = !isAdFreeUser && !shouldHideAds;

	switch (element._type) {
		case 'model.dotcomrendering.pageElements.AudioAtomBlockElement':
			return (
				<Island priority="critical" defer={{ until: 'visible' }}>
					<AudioAtomWrapper
						id={element.id}
						trackUrl={element.trackUrl}
						kicker={element.kicker}
						title={element.title}
						duration={element.duration}
						contentIsNotSensitive={!isSensitive}
						aCastisEnabled={!!switches.acast}
						readerCanBeShownAds={renderAds}
					/>
				</Island>
			);
		case 'model.dotcomrendering.pageElements.BlockquoteBlockElement':
			return (
				<BlockquoteBlockComponent
					key={index}
					html={element.html}
					quoted={element.quoted}
				/>
			);

		case 'model.dotcomrendering.pageElements.CalloutBlockElement':
			return (
				<Island priority="feature" defer={{ until: 'visible' }}>
					<CalloutEmbedBlockComponent callout={element} />
				</Island>
			);
		case 'model.dotcomrendering.pageElements.CalloutBlockElementV2':
			if (switches.callouts) {
				return (
					<Island priority="feature" defer={{ until: 'visible' }}>
						<CalloutBlockComponent
							callout={element}
							pageId={pageId}
						/>
					</Island>
				);
			}
			return null;
		case 'model.dotcomrendering.pageElements.ReporterCalloutBlockElement':
			if (switches.callouts) {
				return (
					<Island priority="feature" defer={{ until: 'visible' }}>
						<ReporterCalloutBlockComponent callout={element} />
					</Island>
				);
			}
			return null;

		case 'model.dotcomrendering.pageElements.CaptionBlockElement':
			return (
				<CaptionBlockComponent
					key={index}
					format={format}
					captionText={element.captionText}
					padCaption={isTimeline}
					credit={element.credit}
					displayCredit={element.displayCredit}
					shouldLimitWidth={element.shouldLimitWidth}
					isOverlaid={element.isOverlaid}
				/>
			);
		case 'model.dotcomrendering.pageElements.CartoonBlockElement':
			return (
				<CartoonComponent
					format={format}
					element={element}
					lightbox={!!switches.lightbox}
				/>
			);
		case 'model.dotcomrendering.pageElements.ChartAtomBlockElement':
			return (
				<Island priority="feature" defer={{ until: 'visible' }}>
					<ChartAtom
						id={element.id}
						html={element.html}
						title={element.title}
					/>
				</Island>
			);

		case 'model.dotcomrendering.pageElements.CodeBlockElement':
			return (
				<CodeBlockComponent
					code={element.html}
					language={element.language}
				/>
			);
		case 'model.dotcomrendering.pageElements.CommentBlockElement':
			return (
				<CommentBlockComponent
					body={element.body}
					avatarURL={element.avatarURL}
					profileURL={element.profileURL}
					profileName={element.profileName}
					dateTime={element.dateTime}
					permalink={element.permalink}
				/>
			);
		case 'model.dotcomrendering.pageElements.DividerBlockElement':
			return (
				<DividerBlockComponent
					size={element.size}
					spaceAbove={element.spaceAbove}
				/>
			);
		case 'model.dotcomrendering.pageElements.DocumentBlockElement':
			return (
				<Island priority="feature" defer={{ until: 'visible' }}>
					<DocumentBlockComponent
						embedUrl={element.embedUrl}
						height={element.height}
						isMainMedia={isMainMedia}
						isTracking={element.isThirdPartyTracking}
						role={element.role}
						source={element.source}
						sourceDomain={element.sourceDomain}
						title={element.title}
						width={element.width}
					/>
				</Island>
			);
		case 'model.dotcomrendering.pageElements.EmbedBlockElement':
			if (!element.safe) {
				if (isMainMedia) {
					return (
						<MainMediaEmbedBlockComponent
							title={element.alt ?? ''}
							srcDoc={element.html}
						/>
					);
				}

				if (format.design === ArticleDesign.HostedArticle) {
					return (
						<HostedEmbedBlockComponent
							html={element.html}
							alt={element.alt ?? ''}
							height={element.height}
							width={element.width}
						/>
					);
				}

				return (
					<Island priority="feature" defer={{ until: 'visible' }}>
						<UnsafeEmbedBlockComponent
							key={index}
							html={element.html}
							alt={element.alt ?? ''}
							index={index}
							role={element.role}
							isTracking={element.isThirdPartyTracking}
							isMainMedia={isMainMedia}
							source={element.source}
							sourceDomain={element.sourceDomain}
							isPinnedPost={isPinnedPost}
						/>
					</Island>
				);
			}
			return (
				<Island priority="feature" defer={{ until: 'visible' }}>
					<EmbedBlockComponent
						key={index}
						html={element.html}
						caption={element.caption}
						role={element.role}
						isTracking={element.isThirdPartyTracking}
						isMainMedia={isMainMedia}
						source={element.source}
						sourceDomain={element.sourceDomain}
					/>
				</Island>
			);
		case 'model.dotcomrendering.pageElements.ExplainerAtomBlockElement':
			return (
				<ExplainerAtom
					key={index}
					id={element.id}
					title={element.title}
					html={element.body}
				/>
			);
		case 'model.dotcomrendering.pageElements.GuideAtomBlockElement':
			return (
				<Island priority="feature" defer={{ until: 'visible' }}>
					<GuideAtomWrapper
						id={element.id}
						title={element.title}
						html={element.html}
						image={element.img}
						credit={element.credit}
					/>
				</Island>
			);
		case 'model.dotcomrendering.pageElements.GuVideoBlockElement':
			return (
				<GuVideoBlockComponent
					html={element.html}
					format={format}
					credit={element.source}
					isMainMedia={isMainMedia}
					caption={element.caption}
				/>
			);
		case 'model.dotcomrendering.pageElements.HighlightBlockElement':
			return <HighlightBlockComponent key={index} html={element.html} />;
		case 'model.dotcomrendering.pageElements.ImageBlockElement':
			return (
				<ImageBlockComponent
					format={format}
					key={index}
					element={element}
					hideCaption={hideCaption}
					isMainMedia={isMainMedia}
					title={element.title}
					isAvatar={element.isAvatar}
					isTimeline={isTimeline}
					articleArrangement={articleArrangement}
				/>
			);
		case 'model.dotcomrendering.pageElements.InstagramBlockElement':
			return (
				<Island priority="feature" defer={{ until: 'visible' }}>
					<InstagramBlockComponent
						key={index}
						element={element}
						index={index}
						isMainMedia={isMainMedia}
					/>
				</Island>
			);
		case 'model.dotcomrendering.pageElements.InteractiveAtomBlockElement':
			if (
				format.design === ArticleDesign.Interactive ||
				format.design === ArticleDesign.FullPageInteractive
			) {
				return (
					<InteractiveLayoutAtom
						id={element.id}
						elementHtml={element.html}
						elementJs={element.js}
						elementCss={element.css}
						customData={normaliseAtomCustomData(element.customData)}
						role={element.role ?? 'inline'}
						type={element._type}
						format={format}
						articleArrangement={articleArrangement}
						isMainMedia={isMainMedia}
					/>
				);
			}
			return (
				<InteractiveAtom
					isMainMedia={isMainMedia}
					id={element.id}
					elementHtml={element.html}
					elementJs={element.js}
					elementCss={element.css}
					title={element.title}
					customData={normaliseAtomCustomData(element.customData)}
					isInLiveBlog={
						format.design === ArticleDesign.LiveBlog ||
						format.design === ArticleDesign.DeadBlog
					}
				/>
			);
		case 'model.dotcomrendering.pageElements.InteractiveBlockElement': {
			return (
				// Deferring interactives until CPU idle achieves the lowest Cumulative Layout Shift (CLS)
				// For more information on the experiment we ran see: https://github.com/guardian/dotcom-rendering/pull/4942
				<Island
					priority="critical"
					defer={{ until: 'idle' }}
					role={element.role ?? 'inline'}
				>
					<InteractiveBlockComponent
						url={element.url}
						scriptUrl={element.scriptUrl}
						alt={element.alt}
						role={element.role}
						format={format}
						elementId={element.elementId}
						caption={element.caption}
						isMainMedia={isMainMedia}
					/>
				</Island>
			);
		}
		case 'model.dotcomrendering.pageElements.ItemLinkBlockElement':
			return <ItemLinkBlockElement html={element.html} />;
		case 'model.dotcomrendering.pageElements.InteractiveContentsBlockElement':
			return (
				<div id={element.elementId} data-spacefinder-role="inline">
					<Island priority="critical" defer={{ until: 'visible' }}>
						<InteractiveContentsBlockComponent
							subheadingLinks={element.subheadingLinks}
							endDocumentElementId={element.endDocumentElementId}
						/>
					</Island>
				</div>
			);
		case 'model.dotcomrendering.pageElements.KeyTakeawaysBlockElement':
			return (
				<KeyTakeaways
					keyTakeaways={element.keyTakeaways}
					format={format}
					ajaxUrl={ajaxUrl}
					pageId={pageId}
					isAdFreeUser={isAdFreeUser}
					isSensitive={isSensitive}
					switches={switches}
					editionId={editionId}
					RenderArticleElement={RenderArticleElement}
					isLastElement={index === totalElements - 1}
					shouldHideAds={shouldHideAds}
				/>
			);
		case 'model.dotcomrendering.pageElements.MapBlockElement':
			return (
				<Island priority="feature" defer={{ until: 'visible' }}>
					<MapEmbedBlockComponent
						format={format}
						embedUrl={element.embedUrl}
						height={element.height}
						width={element.width}
						caption={element.caption}
						credit={element.source}
						title={element.title}
						role={element.role}
						isTracking={element.isThirdPartyTracking}
						isMainMedia={isMainMedia}
						source={element.source}
						sourceDomain={element.sourceDomain}
					/>
				</Island>
			);
		case 'model.dotcomrendering.pageElements.MediaAtomBlockElement':
			if (element.videoPlayerFormat) {
				return (
					<SelfHostedVideoInArticle
						element={element}
						format={format}
						isMainMedia={isMainMedia}
						videoStyle={element.videoPlayerFormat}
						role={element.role}
						caption={element.caption ?? element.title}
					/>
				);
			} else {
				return (
					<VideoAtom
						format={format}
						assets={element.assets}
						poster={element.posterImage?.[0]?.url}
						caption={element.caption ?? element.title}
						isMainMedia={isMainMedia}
					/>
				);
			}
		case 'model.dotcomrendering.pageElements.MiniProfilesBlockElement':
			return (
				<MiniProfiles
					miniProfiles={element.miniProfiles}
					format={format}
					ajaxUrl={ajaxUrl}
					pageId={pageId}
					isAdFreeUser={isAdFreeUser}
					isSensitive={isSensitive}
					switches={switches}
					editionId={editionId}
					RenderArticleElement={RenderArticleElement}
					isLastElement={index === totalElements - 1}
					sectioned={!!isSectionedMiniProfilesArticle}
					shouldHideAds={shouldHideAds}
				/>
			);
		case 'model.dotcomrendering.pageElements.MultiBylinesBlockElement':
			return (
				<MultiBylines
					multiBylines={element.multiBylines}
					format={format}
					ajaxUrl={ajaxUrl}
					pageId={pageId}
					isAdFreeUser={isAdFreeUser}
					isSensitive={isSensitive}
					switches={switches}
					editionId={editionId}
					RenderArticleElement={RenderArticleElement}
					isLastElement={index === totalElements - 1}
					shouldHideAds={shouldHideAds}
				/>
			);
		case 'model.dotcomrendering.pageElements.MultiImageBlockElement':
			return (
				<MultiImageBlockComponent
					format={format}
					key={index}
					images={element.images}
					caption={element.caption}
				/>
			);
		case 'model.dotcomrendering.pageElements.NewsletterSignupBlockElement': {
			const newsletter = element.newsletter;
			const emailSignUpProps = {
				index,
				listId: newsletter.listId,
				identityName: newsletter.identityName,
				category: newsletter.category,
				description: newsletter.description,
				name: newsletter.name,
				frequency: newsletter.frequency,
				theme: newsletter.theme,
				illustrationSquare: newsletter.illustrationSquare,
				exampleUrl: newsletter.exampleUrl,
				idApiUrl: idApiUrl ?? '',
			};
			if (isListElement || isTimeline) {
				return null;
			}
			return (
				<Island priority="feature" defer={{ until: 'visible' }}>
					<EmailSignUpWrapper {...emailSignUpProps} />
				</Island>
			);
		}
		case 'model.dotcomrendering.pageElements.AdPlaceholderBlockElement':
			return renderAds && <AdPlaceholder />;
		case 'model.dotcomrendering.pageElements.NumberedTitleBlockElement':
			return (
				<NumberedTitleBlockComponent
					position={element.position}
					html={element.html}
				/>
			);
		case 'model.dotcomrendering.pageElements.ProfileAtomBlockElement':
			return (
				<Island priority="feature" defer={{ until: 'visible' }}>
					<ProfileAtomWrapper
						id={element.id}
						title={element.title}
						html={element.html}
						image={element.img}
						credit={element.credit}
					/>
				</Island>
			);
		case 'model.dotcomrendering.pageElements.LinkBlockElement':
			return (
				<LinkBlockComponent
					label={element.label}
					url={element.url}
					linkType={element.linkType}
					priority={element.priority}
					latestPrice={element.latestPrice}
				/>
			);
		case 'model.dotcomrendering.pageElements.ProductBlockElement':
			return (
				<ProductElement
					product={element}
					ArticleElementComponent={getNestedArticleElement({
						ajaxUrl,
						editionId,
						isAdFreeUser,
						isSensitive,
						pageId,
						switches,
						webTitle,
						host,
						isPinnedPost,
						starRating,
						shouldHideAds,
					})}
					format={format}
					shouldShowLeftColCard={!!switches.productLeftColCards}
				/>
			);
		case 'model.dotcomrendering.pageElements.PullquoteBlockElement':
			return (
				<PullQuoteBlockComponent
					key={index}
					html={element.html}
					format={format}
					attribution={element.attribution}
					role={element.role}
				/>
			);
		case 'model.dotcomrendering.pageElements.QABlockElement':
			return (
				<Island priority="feature" defer={{ until: 'visible' }}>
					<QandaAtom
						id={element.id}
						title={element.title}
						html={element.html}
						image={element.img}
						credit={element.credit}
					/>
				</Island>
			);
		case 'model.dotcomrendering.pageElements.QAndAExplainerBlockElement':
			return (
				<QAndAExplainers
					qAndAExplainers={element.qAndAExplainers}
					format={format}
					ajaxUrl={ajaxUrl}
					pageId={pageId}
					isAdFreeUser={isAdFreeUser}
					isSensitive={isSensitive}
					switches={switches}
					editionId={editionId}
					RenderArticleElement={RenderArticleElement}
					isLastElement={index === totalElements - 1}
					shouldHideAds={shouldHideAds}
				/>
			);
		case 'model.dotcomrendering.pageElements.QuizAtomBlockElement':
			return (
				<>
					{element.quizType === 'personality' && (
						<Island
							priority="critical"
							defer={{ until: 'visible' }}
						>
							<PersonalityQuizAtom
								id={element.id}
								questions={element.questions}
								resultBuckets={element.resultBuckets}
								pageId={pageId}
								webTitle={webTitle}
								format={format}
							/>
						</Island>
					)}
					{element.quizType === 'knowledge' && (
						<Island
							priority="critical"
							defer={{ until: 'visible' }}
						>
							<KnowledgeQuizAtom
								id={element.id}
								questions={element.questions}
								resultGroups={element.resultGroups}
								pageId={pageId}
								webTitle={webTitle}
								format={format}
							/>
						</Island>
					)}
				</>
			);
		case 'model.dotcomrendering.pageElements.RichLinkBlockElement':
			return (
				<Island priority="feature" defer={{ until: 'idle' }}>
					<RichLinkComponent
						richLinkIndex={index}
						element={element}
						ajaxUrl={ajaxUrl}
						format={format}
					/>
				</Island>
			);
		case 'model.dotcomrendering.pageElements.SoundcloudBlockElement':
			return <SoundcloudBlockComponent element={element} />;
		case 'model.dotcomrendering.pageElements.SpotifyBlockElement':
			return (
				<Island priority="feature" defer={{ until: 'visible' }}>
					<SpotifyBlockComponent
						embedUrl={element.embedUrl}
						height={element.height}
						width={element.width}
						title={element.title}
						format={format}
						caption={element.caption}
						credit="Spotify"
						role={element.role}
						isTracking={element.isThirdPartyTracking}
						isMainMedia={isMainMedia}
						source={element.source}
						sourceDomain={element.sourceDomain}
					/>
				</Island>
			);
		case 'model.dotcomrendering.pageElements.StarRatingBlockElement':
			return (
				<StarRatingBlockComponent
					key={index}
					rating={element.rating}
					size={element.size}
				/>
			);
		case 'model.dotcomrendering.pageElements.SubheadingBlockElement':
			return (
				<SubheadingBlockComponent
					key={index}
					format={format}
					html={element.html}
				/>
			);
		case 'model.dotcomrendering.pageElements.TableBlockElement':
			return <TableBlockComponent element={element} />;

		case 'model.dotcomrendering.pageElements.TextBlockElement':
			return (
				<TextBlockComponent
					key={index}
					isFirstParagraph={index === 0}
					html={element.html}
					format={format}
					forceDropCap={forceDropCap ?? element.dropCap}
				/>
			);
		case 'model.dotcomrendering.pageElements.TimelineAtomBlockElement':
			return (
				<Island priority="feature" defer={{ until: 'visible' }}>
					<TimelineAtom
						id={element.id}
						title={element.title}
						events={element.events}
						description={element.description}
					/>
				</Island>
			);
		case 'model.dotcomrendering.pageElements.DCRTimelineBlockElement':
		case 'model.dotcomrendering.pageElements.DCRSectionedTimelineBlockElement':
			return (
				<Timeline
					timeline={element}
					ArticleElementComponent={getNestedArticleElement({
						ajaxUrl,
						editionId,
						isAdFreeUser,
						isSensitive,
						pageId,
						switches,
						webTitle,
						host,
						isPinnedPost,
						starRating,
						shouldHideAds,
					})}
					format={format}
				/>
			);
		case 'model.dotcomrendering.pageElements.TweetBlockElement':
			if (switches.enhanceTweets) {
				return (
					<Island priority="feature" defer={{ until: 'visible' }}>
						<TweetBlockComponent element={element} />
					</Island>
				);
			}
			return <TweetBlockComponent element={element} />;
		case 'model.dotcomrendering.pageElements.VideoFacebookBlockElement':
			return (
				<Island priority="feature" defer={{ until: 'visible' }}>
					<VideoFacebookBlockComponent
						role={element.role}
						isTracking={element.isThirdPartyTracking}
						isMainMedia={isMainMedia}
						source={element.source}
						sourceDomain={element.sourceDomain}
						format={format}
						embedUrl={element.embedUrl}
						height={element.height}
						width={element.width}
						caption={element.caption}
						credit={element.caption}
						title={element.caption}
					/>
				</Island>
			);
		case 'model.dotcomrendering.pageElements.VideoVimeoBlockElement':
			return (
				<VimeoBlockComponent
					format={format}
					embedUrl={element.embedUrl}
					height={element.height}
					width={element.width}
					caption={element.caption}
					credit={element.credit}
					title={element.title}
					isMainMedia={isMainMedia}
				/>
			);
		case 'model.dotcomrendering.pageElements.VideoYoutubeBlockElement':
			return (
				<YoutubeEmbedBlockComponent
					format={format}
					embedUrl={element.embedUrl}
					height={element.height}
					width={element.width}
					caption={element.caption}
					credit={element.credit}
					title={element.title}
					isMainMedia={isMainMedia}
				/>
			);
		case 'model.dotcomrendering.pageElements.VineBlockElement':
			return (
				<Island priority="feature" defer={{ until: 'visible' }}>
					<VineBlockComponent
						element={element}
						// No role given by CAPI

						role="inline"
						isTracking={element.isThirdPartyTracking}
						source={element.source}
						sourceDomain={element.sourceDomain}
					/>
				</Island>
			);
		case 'model.dotcomrendering.pageElements.WitnessBlockElement': {
			const witnessType = element.witnessTypeData._type;
			switch (witnessType) {
				case 'model.dotcomrendering.pageElements.WitnessTypeDataImage': {
					const { caption, title, authorName, dateCreated, alt } =
						element.witnessTypeData;
					return (
						<WitnessImageBlockComponent
							assets={element.assets}
							caption={caption}
							title={title}
							authorName={authorName}
							dateCreated={dateCreated}
							alt={alt}
						/>
					);
				}
				case 'model.dotcomrendering.pageElements.WitnessTypeDataVideo': {
					const {
						title,
						description,
						authorName,
						youtubeHtml,
						dateCreated,
					} = element.witnessTypeData;
					return (
						<WitnessVideoBlockComponent
							title={title}
							description={description}
							authorName={authorName}
							youtubeHtml={youtubeHtml}
							dateCreated={dateCreated}
						/>
					);
				}
				case 'model.dotcomrendering.pageElements.WitnessTypeDataText': {
					const witnessTypeDataText = element.witnessTypeData;
					return (
						<WitnessTextBlockComponent
							title={witnessTypeDataText.title}
							description={witnessTypeDataText.description}
							authorName={witnessTypeDataText.authorName}
							dateCreated={witnessTypeDataText.dateCreated}
						/>
					);
				}
				default:
					return <></>;
			}
		}
		case 'model.dotcomrendering.pageElements.YoutubeBlockElement':
			return (
				<Island priority="critical" defer={{ until: 'visible' }}>
					<YoutubeBlockComponent
						id={element.id}
						assetId={element.assetId}
						key={index}
						index={index}
						format={format}
						hideCaption={hideCaption}
						isMainMedia={isMainMedia}
						expired={element.expired}
						overrideImage={element.overrideImage}
						posterImage={
							getLargestImageSize(element.posterImage ?? [])?.url
						}
						duration={element.duration}
						mediaTitle={element.caption ?? element.mediaTitle}
						altText={element.altText}
						origin={host}
						stickyVideos={!!(isBlog && switches.stickyVideos)}
						// YT ads on by default on all pages apart from hosted content
						enableAds={!isHostedContentDesign(format.design)}
						hidePillOnMobile={false}
						contentType={contentType}
						contentLayout={contentLayout}
						mobileAspectRatio={mobileAspectRatio}
					/>
				</Island>
			);
		case 'model.dotcomrendering.pageElements.CrosswordElement':
			return (
				<Island
					priority="critical"
					defer={
						format.design === ArticleDesign.Crossword
							? undefined
							: { until: 'visible' }
					}
				>
					<CrosswordComponent
						pageId={
							format.design === ArticleDesign.Crossword
								? pageId
								: undefined
						}
						data={element.crossword}
						restoreCompletion={element.restoreCompletion}
						canRenderAds={renderAds}
					/>
				</Island>
			);
		case 'model.dotcomrendering.pageElements.EnhancedProductSummaryElement':
			return (
				<ProductSummary
					title={element.title}
					products={element.products}
					format={format}
					displayType={element.displayType}
				/>
			);
		case 'model.dotcomrendering.pageElements.AudioBlockElement':
			return (
				<AudioPlayer
					element={element}
					isSensitive={isSensitive}
					isAcastEnabled={!!switches.acast}
				/>
			);
		case 'model.dotcomrendering.pageElements.EventGraphicBlockElement':
			return (
				<div
					css={{
						marginBottom: 12,
						'h3:not(:first-of-type)': {
							paddingTop: space[4],
						},
					}}
				>
					<Island priority="feature" defer={{ until: 'visible' }}>
						<ElectionTrackerWrapper
							electionDataUrl={element.dataUrl.href}
							electionComponents={element.components}
							liveEffects={true}
							// This trackingLabel is currently just used for liveblog and it's temporary
							trackingLabel={'liveblog'}
						/>
					</Island>
				</div>
			);
		case 'model.dotcomrendering.pageElements.ContentAtomBlockElement':
		case 'model.dotcomrendering.pageElements.GenericAtomBlockElement':
		case 'model.dotcomrendering.pageElements.VideoBlockElement':
		default:
			return <></>;
	}
};

// bareElements is the set of element types that don't get wrapped in a Figure
// for most article types, either because they don't need it or because they
// add the figure themselves.
const bareElements = new Set<FEElement['_type']>([
	'model.dotcomrendering.pageElements.BlockquoteBlockElement',
	'model.dotcomrendering.pageElements.CaptionBlockElement',
	'model.dotcomrendering.pageElements.CodeBlockElement',
	'model.dotcomrendering.pageElements.DividerBlockElement',
	'model.dotcomrendering.pageElements.MediaAtomBlockElement',
	'model.dotcomrendering.pageElements.PullquoteBlockElement',
	'model.dotcomrendering.pageElements.StarRatingBlockElement',
	'model.dotcomrendering.pageElements.SubheadingBlockElement',
	'model.dotcomrendering.pageElements.TextBlockElement',
	'model.dotcomrendering.pageElements.InteractiveContentsBlockElement',
	'model.dotcomrendering.pageElements.InteractiveBlockElement',
]);

// RenderArticleElement is a wrapper for renderElement that wraps elements in a
// Figure and adds metadata and (role-) styling appropriate for most article
// types.
export const RenderArticleElement = ({
	format,
	element,
	ajaxUrl,
	host,
	index,
	hideCaption,
	isMainMedia,
	starRating,
	pageId,
	webTitle,
	isAdFreeUser,
	isSensitive,
	switches,
	isPinnedPost,
	editionId,
	forceDropCap,
	isTimeline,
	totalElements,
	isListElement,
	isSectionedMiniProfilesArticle,
	shouldHideAds,
	contentType,
	contentLayout,
	articleArrangement,
	idApiUrl,
	mobileAspectRatio,
}: Props) => {
	const withUpdatedRole = updateRole(element, format);

	const el = renderElement({
		format,
		element: withUpdatedRole,
		ajaxUrl,
		host,
		index,
		isMainMedia,
		hideCaption,
		starRating,
		pageId,
		webTitle,
		isAdFreeUser,
		isSensitive,
		switches,
		isPinnedPost,
		editionId,
		forceDropCap,
		isTimeline,
		totalElements,
		isListElement,
		isSectionedMiniProfilesArticle,
		shouldHideAds,
		contentType,
		contentLayout,
		articleArrangement,
		idApiUrl,
		mobileAspectRatio,
	});

	const isInteractiveAtomInInteractiveGrid =
		format.design === ArticleDesign.Interactive &&
		articleArrangement !== undefined &&
		element._type ===
			'model.dotcomrendering.pageElements.InteractiveAtomBlockElement';

	const needsFigure =
		!bareElements.has(element._type) && !isInteractiveAtomInInteractiveGrid;

	const role =
		'role' in element
			? (element.role as RoleType | 'fullWidth' | undefined)
			: undefined;

	return needsFigure ? (
		<Figure
			key={'elementId' in element ? element.elementId : index}
			isMainMedia={isMainMedia}
			id={'elementId' in element ? element.elementId : undefined}
			role={role}
			className={
				isInteractive(format.design)
					? interactiveLegacyFigureClasses(element._type, role)
					: ''
			}
			type={element._type}
			format={format}
			isTimeline={isTimeline}
			articleArrangement={articleArrangement}
		>
			{el}
		</Figure>
	) : (
		el
	);
};

type ElementLevelPropNames =
	| 'element'
	| 'index'
	| 'forceDropCap'
	| 'hideCaption'
	| 'format'
	| 'isTimeline'
	| 'isListElement'
	| 'isMainMedia';
type ArticleLevelProps = Omit<Props, ElementLevelPropNames>;
type ElementLevelProps = Pick<Props, ElementLevelPropNames>;

export const getNestedArticleElement =
	// eslint-disable-next-line react/display-name -- this is not a React component, but a function that returns one
	(articleProps: ArticleLevelProps) => (elementProps: ElementLevelProps) => (
		<RenderArticleElement {...articleProps} {...elementProps} />
	);

export type NestedArticleElement = ReturnType<typeof getNestedArticleElement>;

export type ArticleElementRenderer = typeof RenderArticleElement;
