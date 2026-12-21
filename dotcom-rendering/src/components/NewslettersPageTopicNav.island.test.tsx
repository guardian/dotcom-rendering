import '@testing-library/jest-dom';
import { act, render, screen, within } from '@testing-library/react';
import { NewslettersPageTopicNav } from './NewslettersPageTopicNav.island';

const topics = [
	{ id: 'topic-get-started', title: 'Get started' },
	{ id: 'topic-in-depth', title: 'In depth' },
	{ id: 'topic-sport', title: 'Sport' },
];

const SCROLL_MARGIN = 70;

/** Fakes the layout: where the bar and each section are in the viewport */
const setLayout = ({
	barTop,
	sectionTops,
}: {
	barTop: number;
	sectionTops: number[];
}) => {
	const bar = document.querySelector<HTMLElement>(
		'[data-component="newsletters-page-topic-nav"]',
	);
	jest.spyOn(bar!, 'getBoundingClientRect').mockReturnValue({
		top: barTop,
	} as DOMRect);

	for (const [index, { id }] of topics.entries()) {
		const section = document.getElementById(id);
		jest.spyOn(section!, 'getBoundingClientRect').mockReturnValue({
			top: sectionTops[index],
		} as DOMRect);
	}
};

let pendingFrames: FrameRequestCallback[] = [];

/** Scrolls the page, then runs the animation frame it schedules */
const scrollPage = () =>
	act(() => {
		window.dispatchEvent(new Event('scroll'));
		const frames = pendingFrames;
		pendingFrames = [];
		for (const frame of frames) frame(0);
	});

const renderNav = () =>
	render(
		<>
			<NewslettersPageTopicNav topics={topics} />
			{topics.map(({ id, title }) => (
				<section
					key={id}
					id={id}
					style={{ scrollMarginTop: `${SCROLL_MARGIN}px` }}
				>
					{title}
				</section>
			))}
		</>,
	);

describe('NewslettersPageTopicNav', () => {
	beforeEach(() => {
		pendingFrames = [];
		jest.spyOn(window, 'requestAnimationFrame').mockImplementation(
			(callback) => pendingFrames.push(callback),
		);
		window.matchMedia = jest.fn().mockReturnValue({ matches: false });
		Element.prototype.scrollTo = jest.fn();
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	it('links to each topic, in order, with tracking', () => {
		renderNav();

		const nav = screen.getByRole('navigation', {
			name: 'Newsletter topics',
		});
		const links = within(nav).getAllByRole('link');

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

	it('invites the reader to explore before the topics, with no topic selected', () => {
		renderNav();
		setLayout({ barTop: 400, sectionTops: [500, 900, 1300] });
		scrollPage();

		expect(
			screen.getByText('Explore newsletters by topic'),
		).toBeInTheDocument();
		expect(
			screen
				.getAllByRole('link')
				.filter((link) => link.hasAttribute('aria-current')),
		).toHaveLength(0);
	});

	it('offers to jump to a topic, and selects the current topic, once stuck', () => {
		renderNav();
		setLayout({ barTop: 0, sectionTops: [-400, SCROLL_MARGIN, 600] });
		scrollPage();

		expect(screen.getByText('Jump to topic')).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'In depth' })).toHaveAttribute(
			'aria-current',
			'location',
		);
		expect(
			screen.getByRole('link', { name: 'Get started' }),
		).not.toHaveAttribute('aria-current');
	});

	it('follows the reader as they scroll through the topics', () => {
		renderNav();
		setLayout({ barTop: 0, sectionTops: [0, 400, 800] });
		scrollPage();

		expect(
			screen.getByRole('link', { name: 'Get started' }),
		).toHaveAttribute('aria-current', 'location');

		setLayout({ barTop: 0, sectionTops: [-800, -400, 10] });
		scrollPage();

		expect(screen.getByRole('link', { name: 'Sport' })).toHaveAttribute(
			'aria-current',
			'location',
		);
	});
});
