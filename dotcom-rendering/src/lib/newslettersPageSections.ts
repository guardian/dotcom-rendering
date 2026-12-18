import type { Newsletter } from '../types/content';
import type { GroupedNewsletters } from '../types/newslettersPage';

export type NewslettersPageSection = {
	title: string;
	subtitle?: string;
	newsletters: Newsletter[];
};

const isBlank = (title: string): boolean => title.trim() === '';

/**
 * Turns the configured groups into the topic sections shown on the
 * redesigned page.
 *
 * Some editions (e.g. Australia) split a topic across several groups so the
 * existing page can show it in short carousels: the first group has the topic
 * title and the rest have a blank title (`' '`). The redesign has no
 * carousels, so blank-titled groups are merged into the section above them,
 * keeping the configured order. Sections with no newsletters are dropped.
 */
export const getNewslettersPageSections = ({
	groups,
}: GroupedNewsletters): NewslettersPageSection[] => {
	const sections: NewslettersPageSection[] = [];

	for (const group of groups) {
		const previous = sections.at(-1);
		if (isBlank(group.title) && previous) {
			previous.newsletters.push(...group.newsletters);
		} else {
			sections.push({
				title: group.title.trim(),
				subtitle: group.subtitle,
				newsletters: [...group.newsletters],
			});
		}
	}

	return sections.filter((section) => section.newsletters.length > 0);
};
