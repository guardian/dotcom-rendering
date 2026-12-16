import type { FETagType, TagType } from '../types/tag';

export const enhanceTags = (tags: FETagType[]): TagType[] =>
	tags.map((tag) => enhanceTag(tag));

export const enhanceTag = ({
	properties: {
		id,
		tagType: type,
		webTitle: title,
		twitterHandle,
		bylineImageUrl,
		contributorLargeImagePath: bylineLargeImageUrl,
	},
}: FETagType): TagType => ({
	id,
	type,
	title,
	twitterHandle,
	bylineImageUrl,
	bylineLargeImageUrl,
});
