import { getNewslettersPageSections } from '../lib/newslettersPageSections';
import type { GroupedNewsletters } from '../types/newslettersPage';
import { Island } from './Island';
import { NewslettersPageGroupCards } from './NewslettersPageGroupCards.island';
import { NewslettersPageSection } from './NewslettersPageSection';
import { NewslettersPageTopicNav } from './NewslettersPageTopicNav.island';

type Props = {
	groupedNewsletters: GroupedNewsletters;
};

export const NewslettersPageGroups = ({ groupedNewsletters }: Props) => {
	const sections = getNewslettersPageSections(groupedNewsletters);
	// Only the id and title, to keep the newsletters out of the island's props
	const topics = sections
		.filter(({ title }) => title !== '')
		.map(({ id, title }) => ({ id, title }));

	return (
		<>
			{topics.length > 0 && (
				<Island priority="feature" defer={{ until: 'visible' }}>
					<NewslettersPageTopicNav topics={topics} />
				</Island>
			)}
			{sections.map((section, index) => (
				<NewslettersPageSection
					key={section.id}
					id={section.id}
					title={section.title}
				>
					<Island priority="feature" defer={{ until: 'visible' }}>
						<NewslettersPageGroupCards
							groupTitle={section.title}
							groupPosition={index}
							newsletters={section.newsletters}
						/>
					</Island>
				</NewslettersPageSection>
			))}
		</>
	);
};
