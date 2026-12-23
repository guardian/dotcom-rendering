import { css } from '@emotion/react';
import { from, until } from '@guardian/source/foundations';
import type { ArticleFormat } from '../../lib/articleFormat';
import type { EditionId } from '../../lib/edition';
import { renderElement } from '../../lib/renderElement';
import type { ArticleDeprecated } from '../../types/article';
import type { Switches } from '../../types/config';
import type { FEElement } from '../../types/content';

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

interface Props {
	article: ArticleDeprecated;
	format: ArticleFormat;
}

export const FullPageInteractiveArticle = ({ article, format }: Props) => {
	const {
		config: { host },
	} = article;

	return (
		<Renderer
			format={format}
			elements={article.blocks[0] ? article.blocks[0].elements : []}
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
	);
};
