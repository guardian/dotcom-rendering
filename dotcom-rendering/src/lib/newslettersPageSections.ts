import type { Newsletter } from '../types/content';
import type { GroupedNewsletters } from '../types/newslettersPage';

export type NewslettersPageSection = {
	/** Unique within the page, so it can be used as the section's anchor */
	id: string;
	title: string;
	newsletters: Newsletter[];
};

const toSlug = (title: string): string =>
	title
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');

/**
 * Some editions (e.g. Australia) split a topic across several groups, with
 * a blank title (`' '`) on all but the first, so the existing page can show
 * it in short carousels. Those groups are merged into the section before.
 *
 * Each section gets an anchor id from its title, e.g. `topic-in-depth`, so
 * the topic navigation can link to it. A number is added to repeated titles,
 * and used in place of a missing title.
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

	const usedIds = new Set<string>();

	return sections.map((section, index) => {
		const base = `topic-${toSlug(section.title) || String(index + 1)}`;
		let id = base;
		for (let suffix = 2; usedIds.has(id); suffix++) {
			id = `${base}-${suffix}`;
		}
		usedIds.add(id);

		return { id, ...section };
	});
};
