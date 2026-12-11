import type { TagType } from '../../types/tag';

/**
 * Configuration for content that should be suppressed from Braze messages.
 * This applies to banners, epics, and other Braze content.
 */
const BRAZE_SUPPRESSION_CONFIG = {
	tagIds: ['film/naza', 'crosswords/crosswords'],
	pageIds: ['film/naza'],
	sectionIds: ['puzzles-and-games', 'crosswords', 'puzzles'],
	contentTypes: [] as string[],
};

export type BrazeContentContext = {
	tags: TagType[];
	pageId: string;
	sectionId: string;
	contentType: string;
};

/**
 * Checks if Braze content should be suppressed for the given article or page.
 * @param context Tags, page ID, section ID and content type of the current page
 * @returns true if Braze content should be suppressed, false otherwise
 */
export const shouldSuppressBrazeContent = ({
	tags,
	pageId,
	sectionId,
	contentType,
}: BrazeContentContext): boolean => {
	// Check if any article tag matches the suppression list
	if (tags.some((tag) => BRAZE_SUPPRESSION_CONFIG.tagIds.includes(tag.id))) {
		return true;
	}

	// Check if the page ID matches the suppression list
	if (BRAZE_SUPPRESSION_CONFIG.pageIds.includes(pageId)) {
		return true;
	}

	// Check if the section ID matches the suppression list
	if (BRAZE_SUPPRESSION_CONFIG.sectionIds.includes(sectionId)) {
		return true;
	}

	// Check if the content type matches the suppression list
	if (
		BRAZE_SUPPRESSION_CONFIG.contentTypes.some((ct) =>
			contentType.toLowerCase().includes(ct.toLowerCase()),
		)
	) {
		return true;
	}

	return false;
};
