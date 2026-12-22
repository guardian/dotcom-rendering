import '@testing-library/jest-dom';
import { render, screen, within } from '@testing-library/react';
import { NewslettersPageTopicNav } from './NewslettersPageTopicNav.island';

const topics = [
	{ id: 'topic-get-started', title: 'Get started' },
	{ id: 'topic-in-depth', title: 'In depth' },
	{ id: 'topic-sport', title: 'Sport' },
];

describe('NewslettersPageTopicNav', () => {
	it('links to each topic, in order, with tracking', () => {
		render(<NewslettersPageTopicNav topics={topics} />);

		const links = within(
			screen.getByRole('navigation', { name: 'Newsletter topics' }),
		).getAllByRole('link');

		expect(links.map((link) => link.textContent)).toEqual([
			'Get started',
			'In depth',
			'Sport',
		]);
		expect(links[1]).toHaveAttribute('href', '#topic-in-depth');
		expect(links[1]).toHaveAttribute(
			'data-link-name',
			'newsletters-topic-nav-1-topic-in-depth',
		);
	});

	it('invites the reader to explore, with no topic selected, before they reach the topics', () => {
		render(<NewslettersPageTopicNav topics={topics} />);

		expect(
			screen.getByText('Explore newsletters by topic'),
		).toBeInTheDocument();
		for (const link of screen.getAllByRole('link')) {
			expect(link).not.toHaveAttribute('aria-current');
		}
	});
});
