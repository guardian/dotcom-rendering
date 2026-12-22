import { slugify } from '../model/enhance-H2s';
import type { Newsletter } from '../types/content';
import type { GroupedNewsletters } from '../types/newslettersPage';

export type NewslettersPageSection = {
	/** Unique within the page, e.g. `topic-2-in-depth` */
	id: string;
	title: string;
	newsletters: Newsletter[];
};

/**
 * Some editions (e.g. Australia) split a topic across several groups, with
 * a blank title (`' '`) on all but the first, so the existing page can show
 * it in short carousels. Those groups are merged into the section before.
 *
 * Each section gets an id from its position and title, e.g. `topic-2-in-depth`.
 * The position keeps repeated titles apart.
 */
export const getNewslettersPageSections = ({
	groups,
}: GroupedNewsletters): NewslettersPageSection[] => {
	const sections: Array<Omit<NewslettersPageSection, 'id'>> = [];

	for (const group of groups) {
		if (group.newsletters.length === 0) continue;

		const title = group.title.trim();
		const previous = sections.at(-1);

		if (title === '' && previous) {
			previous.newsletters = [
				...previous.newsletters,
				...group.newsletters,
			];
		} else {
			sections.push({
				title,
				newsletters: group.newsletters,
			});
		}
	}

	return sections.map((section, index) => ({
		id: `topic-${index + 1}-${slugify(section.title)}`,
		...section,
	}));
};
