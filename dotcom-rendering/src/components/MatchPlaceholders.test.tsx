import '@testing-library/jest-dom';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { SWRConfig } from 'swr';
import { ArticleDesign, ArticleDisplay, Pillar } from '../lib/articleFormat';
import type {
	EnvironmentClient,
	LiveActivitiesClient,
	MatchNotificationsClient,
	NotificationsClient,
} from '../lib/bridgetApi';
import type { ArticleDeprecated } from '../types/article';
import { CricketMatchHeader } from './CricketMatchHeader/CricketMatchHeader';
import { CricketMiniMatchStats } from './CricketMiniMatchStats';
import { FootballMatchHeader } from './FootballMatchHeader/FootballMatchHeader';
import { FootballMiniMatchStats } from './FootballMiniMatchStats';

const pending = () => new Promise<never>(() => undefined);

const renderWithFreshSWRCache = (ui: ReactNode) =>
	render(<SWRConfig value={{ provider: () => new Map() }}>{ui}</SWRConfig>);

const placeholderCss = (container: HTMLElement): string => {
	const placeholder = container.querySelector('[data-name="placeholder"]');
	expect(placeholder).toBeInTheDocument();
	const inner = placeholder?.firstElementChild;
	expect(inner).toBeInstanceOf(HTMLElement);
	if (!(inner instanceof HTMLElement) || !inner.className) {
		throw new Error('Expected placeholder to have a styled inner element');
	}

	const matchingRules: string[] = [];
	for (const sheet of Array.from(document.styleSheets)) {
		for (const rule of Array.from(sheet.cssRules)) {
			if (rule.cssText.includes(`.${inner.className}`)) {
				matchingRules.push(rule.cssText);
			}
		}
	}
	return matchingRules.join('\n');
};

const expectPageBackgroundPlaceholder = (container: HTMLElement) => {
	expect(placeholderCss(container)).toContain(
		'background-color: var(--article-background)',
	);
};

describe('match loading placeholders', () => {
	it('uses the page background for the football match header placeholder', () => {
		const { container } = renderWithFreshSWRCache(
			<FootballMatchHeader
				initialTab="live"
				leagueName="Premier League"
				edition="UK"
				matchHeaderURL="https://example.com/football/header.json"
				renderingTarget="Apps"
				baseUrl="https://www.theguardian.com"
				getHeaderData={pending}
				refreshInterval={0}
				notificationsClient={{} as NotificationsClient}
				matchNotificationsClient={{} as MatchNotificationsClient}
				environmentClient={{} as EnvironmentClient}
				liveActivitiesClient={{} as LiveActivitiesClient}
			/>,
		);

		expectPageBackgroundPlaceholder(container);
	});

	it('uses the page background for the cricket match header placeholder', () => {
		const { container } = renderWithFreshSWRCache(
			<CricketMatchHeader
				matchHeaderURL="https://example.com/cricket/header.json"
				edition="UK"
				selectedTab="live"
				tabContentId="live-blog"
				format={{
					design: ArticleDesign.LiveBlog,
					display: ArticleDisplay.Standard,
					theme: Pillar.Sport,
				}}
				article={
					{
						guardianBaseURL: 'https://www.theguardian.com',
						pageId: 'sport/2026/jun/25/cricket-match',
					} as ArticleDeprecated
				}
				renderingTarget="Apps"
				getHeaderData={pending}
				refreshInterval={0}
			/>,
		);

		expectPageBackgroundPlaceholder(container);
	});

	it('uses the page background for the football mini match stats placeholder', () => {
		const { container } = renderWithFreshSWRCache(
			<FootballMiniMatchStats
				matchStatsUrl="https://example.com/football/stats.json"
				getMatchStatsData={pending}
				refreshInterval={0}
			/>,
		);

		expectPageBackgroundPlaceholder(container);
	});

	it('uses the page background for the cricket mini match stats placeholder', () => {
		const { container } = renderWithFreshSWRCache(
			<CricketMiniMatchStats
				matchStatsUrl="https://example.com/cricket/stats.json"
				getMatchStatsData={pending}
				refreshInterval={0}
			/>,
		);

		expectPageBackgroundPlaceholder(container);
	});
});
