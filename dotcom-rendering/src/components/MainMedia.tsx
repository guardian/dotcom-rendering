import { css } from '@emotion/react';
import { breakpoints, from, space, until } from '@guardian/source/foundations';
import type { LayoutType } from '../layouts/lib/articleArrangements';
import {
	ArticleDesign,
	ArticleDisplay,
	type ArticleFormat,
} from '../lib/articleFormat';
import type { EditionId } from '../lib/edition';
import { getZIndex } from '../lib/getZIndex';
import { RenderArticleElement } from '../lib/renderElement';
import { palette } from '../palette';
import type { Switches } from '../types/config';
import type { FEElement } from '../types/content';

const mainMedia = css`
	height: 100%;

	${until.tablet} {
		margin: 0;
		order: 2;
	}

	img {
		flex: 0 0 auto; /* IE */
		width: 100%;
		height: 100%;
	}
`;

const noGutters = css`
	${until.phablet} {
		margin-left: -20px;
		margin-right: -20px;
	}

	${until.mobileLandscape} {
		margin-left: -10px;
		margin-right: -10px;
	}
`;

const padBottom = css`
	padding-bottom: ${space[1]}px;
`;

const chooseWrapper = (format: ArticleFormat, isWonderSeries: boolean) => {
	if (isWonderSeries) {
		return '';
	}
	switch (format.display) {
		case ArticleDisplay.Standard: {
			switch (format.design) {
				case ArticleDesign.LiveBlog:
				case ArticleDesign.DeadBlog:
				case ArticleDesign.WeekendEssay:
					return '';
				case ArticleDesign.Video:
				case ArticleDesign.Audio:
					return padBottom;
				case ArticleDesign.HostedVideo:
					return css`
						margin: auto;
						max-width: ${breakpoints.desktop}px;
						height: 100%;
					`;
				default:
					return noGutters;
			}
		}
		case ArticleDisplay.Showcase:
			switch (format.design) {
				case ArticleDesign.Picture:
				case ArticleDesign.Interactive:
					return '';
				default:
					return noGutters;
			}
		default:
			return noGutters;
	}
};

const weekendReadFrame = css`
	position: relative;
	padding: 10px;
	${from.wide} {
		padding: 15px;
	}
	&::before {
		content: '';
		display: block;
		background: url('https://uploads.guim.co.uk/2026/11/05/weekend-read-frame.png')
			center / contain no-repeat;
		filter: ${palette('--weekend-read-frame-filter')};
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
`;

const wonderSeriesFrame = css`
	position: relative;
	overflow: visible;
	container-type: inline-size;

	--corner-ratio: 1791 / 905;
	--flower-ratio: 805 / 1882;

	--corner-left: -3cqw;
	--corner-bottom: -7cqw;

	--flower-height: 52%;
	--flower-left: 0;
	--flower-top: -6%;

	${from.tablet} {
		--flower-height: 55%;
		--flower-left: -3cqw;
		--flower-top: -5%;
	}

	${from.desktop} {
		--flower-top: 1%;
		--flower-height: 63%;
		--flower-left: -14cqw;
	}

	${from.wide} {
		--corner-bottom: -2cqw;
		--flower-height: 63%;
	}

	&::before,
	&::after {
		content: '';
		position: absolute;
		pointer-events: none;
		z-index: ${getZIndex('banner')};
		background-size: 100% 100%;
		background-repeat: no-repeat;
		width: auto;
	}

	&::before {
		left: var(--corner-left);
		bottom: var(--corner-bottom);
		width: 104cqw;
		aspect-ratio: var(--corner-ratio);
		background-image: url('https://uploads.guim.co.uk/2026/12/18/wonder-series-corner.png');
	}

	&::after {
		left: var(--flower-left);
		top: var(--flower-top);
		height: var(--flower-height);
		aspect-ratio: var(--flower-ratio);
		background-image: url('https://uploads.guim.co.uk/2026/12/18/wonder-flower.png');
	}
`;

type Props = {
	format: ArticleFormat;
	elements: FEElement[];
	hideCaption?: boolean;
	host?: string;
	pageId: string;
	webTitle: string;
	ajaxUrl: string;
	isAdFreeUser: boolean;
	isSensitive: boolean;
	switches: Switches;
	editionId: EditionId;
	shouldHideAds: boolean;
	contentType?: string;
	contentLayout?: string;
	articleArrangement?: LayoutType;
};

export const MainMedia = ({
	elements,
	format,
	hideCaption,
	host,
	pageId,
	webTitle,
	ajaxUrl,
	isAdFreeUser,
	isSensitive,
	switches,
	editionId,
	shouldHideAds,
	contentType,
	contentLayout,
	articleArrangement,
}: Props) => {
	const isWonderSeries = true;
	return (
		<div
			css={[
				mainMedia,
				chooseWrapper(format, isWonderSeries),
				articleArrangement === 'immersivePortrait' &&
					format.design === ArticleDesign.WeekendEssay &&
					weekendReadFrame,
				isWonderSeries && wonderSeriesFrame,
			]}
		>
			{elements.map((element, index) => (
				<RenderArticleElement
					key={index}
					format={format}
					element={element}
					ajaxUrl={ajaxUrl}
					host={host}
					index={index}
					isMainMedia={true}
					pageId={pageId}
					webTitle={webTitle}
					isAdFreeUser={isAdFreeUser}
					isSensitive={isSensitive}
					switches={switches}
					hideCaption={hideCaption}
					editionId={editionId}
					shouldHideAds={shouldHideAds}
					contentType={contentType}
					contentLayout={contentLayout}
					articleArrangement={articleArrangement}
				/>
			))}
		</div>
	);
};
