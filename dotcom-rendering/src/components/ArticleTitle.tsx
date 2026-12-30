import { css } from '@emotion/react';
import { from } from '@guardian/source/foundations';
import { grid } from '../../src/grid';
import { type LayoutType } from '../layouts/lib/articleArrangements';
import {
	ArticleDesign,
	ArticleDisplay,
	type ArticleFormat,
	hasImmersiveGridTitleRule,
} from '../lib/articleFormat';
import { palette as themePalette } from '../palette';
import type { TagType } from '../types/tag';
import { SeriesSectionLink } from './SeriesSectionLink';

type Props = {
	format: ArticleFormat;
	layoutType?: LayoutType;
	sectionLabel: string;
	tags: TagType[];
	sectionUrl: string;
	guardianBaseURL: string;
	isMatch?: boolean;
	ophanComponentLink?: string;
};

const sectionStyles = css`
	padding-top: 8px;
	display: flex;
	flex-direction: row;
	${from.leftCol} {
		flex-direction: column;
	}
`;

const immersiveGridMargins = css`
	max-width: 80vw;
	min-width: 200px;
	margin-bottom: 0;
`;

const immersivePortraitSeriesRule = css`
	${from.desktop} {
		display: flex;
		align-items: flex-end;
		width: calc(100% + 2px);
		max-width: none;

		&::after {
			content: '';
			flex: 1;
			border-bottom: 1px solid ${themePalette('--article-border')};
		}
	}
`;

const galleryStyles = css`
	${grid.column.all}

	grid-row: 6/7;
	max-width: 400px;
	min-width: 200px;

	${from.tablet} {
		${grid.between('centre-column-start', 'grid-end')};
		margin-left: -10px;
	}
`;

export const ArticleTitle = ({
	format,
	layoutType,
	tags,
	sectionLabel,
	sectionUrl,
	guardianBaseURL,
	isMatch,
	ophanComponentLink,
}: Props) => {
	const hasImmersivePortraitTitleRule =
		layoutType === 'immersivePortrait' &&
		hasImmersiveGridTitleRule(format, tags);

	const isWonderSeries = true;

	return (
		<div
			data-link-name={ophanComponentLink}
			css={[
				[ArticleDesign.Gallery, ArticleDesign.HostedGallery].includes(
					format.design,
				) && galleryStyles,
				sectionStyles,
				(layoutType === 'immersivePortrait' &&
					format.design === ArticleDesign.WeekendEssay) ||
					(isWonderSeries &&
						css`
							position: relative;
							min-height: 71px;
							height: 100%;
						`),
			]}
		>
			<div
				css={[
					format.display === ArticleDisplay.Immersive &&
						format.design !== ArticleDesign.WeekendEssay &&
						immersiveGridMargins,
					hasImmersivePortraitTitleRule &&
						immersivePortraitSeriesRule,
				]}
			>
				<SeriesSectionLink
					format={format}
					layoutType={layoutType}
					tags={tags}
					sectionLabel={sectionLabel}
					sectionUrl={sectionUrl}
					guardianBaseURL={guardianBaseURL}
					isMatch={isMatch}
				/>
			</div>
			{layoutType === 'immersivePortrait' &&
				format.design === ArticleDesign.WeekendEssay && (
					<img
						src="https://interactive.guim.co.uk/atoms/2025/04/2025-weekend-essay-test/assets/v/1791480673/book.gif"
						alt="Book"
						data-chromatic="ignore"
						css={css`
							position: absolute;
							right: 0;
							bottom: 0;
							width: 70px;
							height: 70px;
							${from.leftCol} {
								width: 110px;
								height: 110px;
							}
							@media (prefers-color-scheme: dark) {
								:root:not([data-color-scheme='light']) & {
									filter: invert(1);
								}
							}
						`}
					/>
				)}
			{isWonderSeries && (
				<img
					src="https://uploads.guim.co.uk/2026/12/18/wonder-goose.png"
					alt="Wonder Goose"
					data-chromatic="ignore"
					css={css`
						position: absolute;
						right: 0;
						bottom: 0;
						width: 70px;
						height: 70px;
						${from.desktop} {
							right: 20%;
							width: 90px;
							height: 90px;
						}
						${from.leftCol} {
							width: 110px;
							height: 110px;
						}
					`}
				/>
			)}
		</div>
	);
};
