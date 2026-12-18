import type { Newsletter } from '../types/content';
import type { GroupedNewsletters } from '../types/newslettersPage';

export type NewslettersPageSection = {
	title: string;
	subtitle?: string;
	newsletters: Newsletter[];
};

/**
 * Turns the configured groups into the topic sections shown on the
 * redesigned page, keeping the configured order. Sections with no
 * newsletters are dropped.
 *
 * Some editions (e.g. Australia) split a topic across several groups with a
 * blank title (`' '`) so the existing page can show it in short carousels.
 * For now each of those groups is its own untitled section.
 */
export const getNewslettersPageSections = ({
	groups,
}: GroupedNewsletters): NewslettersPageSection[] =>
	groups
		.filter((group) => group.newsletters.length > 0)
		.map((group) => ({
			title: group.title.trim(),
			subtitle: group.subtitle,
			newsletters: [...group.newsletters],
		}));
