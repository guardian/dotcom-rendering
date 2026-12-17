import type { Switches } from '../types/config';
import type { TagType } from '../types/tag';

/**
 * The Filter is the Guardian's shopping/product-review vertical. Its
 * article pageIds always start with one of these section prefixes,
 * e.g. `thefilter/2026/jul/02/best-thing-ever`.
 */
const FILTER_PAGE_ID_PREFIXES = ['thefilter/', 'thefilter-us/'];

export const isFilterPageId = (pageId: string): boolean =>
	FILTER_PAGE_ID_PREFIXES.some((prefix) => pageId.startsWith(prefix));

/**
 * Tags that identify Filter content: the Filter series tags, which Composer
 * uses to present an article as The Filter, and the Filter commissioning desk
 * tracking tags. Matching either one counts as Filter content, so prefer this
 * over the pageId when deciding whether something is The Filter.
 */
const UK_FILTER_TAG_IDS = [
	'thefilter/series/the-filter',
	'tracking/commissioningdesk/the-filter',
];

const US_FILTER_TAG_IDS = [
	'thefilter-us/series/thefilter-us',
	'tracking/commissioningdesk/filter-us',
];

export const hasFilterTag = (tags: Array<Pick<TagType, 'id'>>): boolean =>
	tags.some(
		(tag) =>
			UK_FILTER_TAG_IDS.includes(tag.id) ||
			US_FILTER_TAG_IDS.includes(tag.id),
	);

export const shouldDisableFilterStrikethrough = (
	tags: Array<Pick<TagType, 'id'>>,
	switches: Switches,
): boolean => {
	const isUk = tags.some((tag) => UK_FILTER_TAG_IDS.includes(tag.id));
	const isUs = tags.some((tag) => US_FILTER_TAG_IDS.includes(tag.id));

	if (isUk && !isUs) return switches.affiliateStrikethroughUk !== true;
	if (isUs && !isUk) return switches.affiliateStrikethroughUs !== true;
	return true;
};

export const isRepublished = (
	firstPublicationDate: string | undefined,
	webPublicationDate: string,
): boolean =>
	firstPublicationDate !== undefined &&
	Date.parse(firstPublicationDate) !== Date.parse(webPublicationDate);
