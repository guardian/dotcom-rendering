import type { Newsletter } from '../types/content';
import type { GroupedNewsletters } from '../types/newslettersPage';

export type NewslettersPageSection = {
	title: string;
	subtitle?: string;
	newsletters: Newsletter[];
};

/**
 * Turns the configured groups into the topic sections shown on the
 * redesigned page, keeping the configured order. Groups with no newsletters
 * are dropped.
 *
 * Some editions (e.g. Australia) split a topic across several groups, with
 * a blank title (`' '`) on all but the first, so the existing page can show
 * it in short carousels. Those groups are merged into the section before.
 */
export const getNewslettersPageSections = ({
	groups,
}: GroupedNewsletters): NewslettersPageSection[] => {
	const sections: NewslettersPageSection[] = [];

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
				subtitle: group.subtitle,
				newsletters: group.newsletters,
			});
		}
	}

	return sections;
};
