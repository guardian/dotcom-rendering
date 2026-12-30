import { css } from '@emotion/react';
import { log } from '@guardian/libs';
import {
	from,
	headlineBold20Object,
	headlineBold24Object,
	space,
	textSans12Object,
	textSans14Object,
	textSans15Object,
	textSansBold12Object,
	textSansBold14Object,
	textSansBold17Object,
	textSansItalic14Object,
	textSansItalic15Object,
	until,
} from '@guardian/source/foundations';
import { useMemo } from 'react';
import type { SWRConfiguration } from 'swr';
import useSWR from 'swr';
import type { FootballMatch, Scorer } from '../../footballMatchV2';
import { grid } from '../../grid';
import { ArticleDesign, type ArticleFormat } from '../../lib/articleFormat';
import type {
	EnvironmentClient,
	LiveActivitiesClient,
	MatchNotificationsClient,
	NotificationsClient,
} from '../../lib/bridgetApi';
import {
	type EditionId,
	getLocaleFromEdition,
	getTimeZoneFromEdition,
} from '../../lib/edition';
import { palette } from '../../palette';
import type { ArticleDeprecated } from '../../types/article';
import type { RenderingTarget } from '../../types/renderingTarget';
import { BigNumber } from '../BigNumber';
import { MatchHeaderFallback } from '../MatchHeaderFallback';
import { Placeholder } from '../Placeholder';
import { TeamCrest } from '../TeamCrest';
import {
	background,
	border,
	primaryText,
	scoreSecondaryText,
	secondaryText,
} from './colours';
import { type HeaderData, parse as parseHeaderData } from './headerData';
import { Hr } from './Hr';
import { Notifications } from './Notifications';
import type { TabName } from './Tabs';
import { Tabs } from './Tabs';

export type FootballMatchHeaderProps = {
	initialTab: TabName;
	initialData?: HeaderData;
	leagueName: string;
	leagueURL?: string;
	edition: EditionId;
	matchHeaderURL: string;
	renderingTarget: RenderingTarget;
	baseUrl: string;
	format?: ArticleFormat;
	article?: ArticleDeprecated;
};

type Props = FootballMatchHeaderProps & {
	getHeaderData: (url: string) => Promise<unknown>;
	refreshInterval: number;
	notificationsClient: NotificationsClient;
	matchNotificationsClient: MatchNotificationsClient;
	environmentClient: EnvironmentClient;
	liveActivitiesClient: LiveActivitiesClient;
};

export const FootballMatchHeader = (props: Props) => {
	const { data, error } = useSWR<HeaderData, Error>(
		props.matchHeaderURL,
		fetcher(props.initialTab, props.renderingTarget, props.getHeaderData),
		swrOptions(props.refreshInterval),
	);

	const match = data?.match ?? props.initialData?.match;
	const tabs = data?.tabs ?? props.initialData?.tabs;

	if (error) {
		if (
			props.article &&
			props.format &&
			(props.format.design === ArticleDesign.LiveBlog ||
				props.format.design === ArticleDesign.DeadBlog)
		) {
			return (
				<MatchHeaderFallback
					format={props.format}
					article={props.article}
				/>
			);
		}
		return null;
	}

	if (match === undefined || tabs === undefined) {
		return (
			<Placeholder
				heights={
					new Map([
						['mobile', 182],
						['leftCol', 172],
					])
				}
				backgroundColor={palette('--article-background')}
			/>
		);
	}

	return (
		<section
			style={{
				backgroundColor: palette(background(match.kind)),
				color: palette(primaryText(match.kind)),
			}}
		>
			<div
				css={{
					'&': css(
						grid.paddedContainer,
						grid.outerRules(
							palette(
								'--football-match-header-fixture-result-border',
							),
						),
					),
					[from.tablet]: {
						borderColor: palette(
							'--football-match-header-fixture-result-border',
						),
					},
				}}
			>
				<StatusLine
					leagueName={props.leagueName}
					leagueURL={props.leagueURL}
					match={match}
					edition={props.edition}
				/>
				<Hr borderStyle="dotted" borderColour={border(match.kind)} />
				<Teams match={match} baseUrl={props.baseUrl} />
				<Comment match={match} />
				<Notifications
					edition={props.edition}
					match={match}
					notificationsClient={props.notificationsClient}
					matchNotificationsClient={props.matchNotificationsClient}
					environmentClient={props.environmentClient}
					liveActivitiesClient={props.liveActivitiesClient}
				/>
				<Hr borderStyle="solid" borderColour={border(match.kind)} />
				<Tabs
					sportKind="football"
					matchKind={match.kind}
					selected={props.initialTab}
					reportTab={tabs.reportURL}
					liveTab={tabs.liveURL}
					infoTab={tabs.infoURL}
				/>
			</div>
		</section>
	);
};

const swrOptions = (refreshInterval: number): SWRConfiguration<HeaderData> => ({
	errorRetryCount: 1,
	refreshInterval: (latestData: HeaderData | undefined) => {
		return latestData?.match.kind === 'Live' ||
			latestData?.match.kind === 'Fixture'
			? refreshInterval
			: 0;
	},
});

const fetcher =
	(
		selected: TabName,
		renderingTarget: RenderingTarget,
		getHeaderData: Props['getHeaderData'],
	) =>
	(url: string): Promise<HeaderData> =>
		getHeaderData(url)
			.then(parseHeaderData(selected, renderingTarget))
			.then((result) => {
				if (!result.ok) {
					log('dotcom', result.error);
					throw new Error();
				} else {
					return result.value;
				}
			})
			.catch(() => {
				log('dotcom', 'Failed to fetch match header json');
				throw new Error();
			});

const StatusLine = (props: {
	leagueName: string;
	leagueURL?: string;
	match: FootballMatch;
	edition: EditionId;
}) => (
	<p
		css={{
			...textSans14Object,
			'&': css(grid.column.centre),
			paddingTop: space[2],
			paddingBottom: space[1],
			[from.leftCol]: {
				'&': css(grid.column.left),
				padding: `${space[3]}px 0 0`,
			},
		}}
		style={{
			color: palette(secondaryText(props.match.kind)),
		}}
	>
		<LeagueName
			matchKind={props.match.kind}
			name={props.leagueName}
			url={props.leagueURL}
		/>
		{props.match.venue ? `${props.match.venue} • ` : null}
		<MatchStatus edition={props.edition} match={props.match} />
	</p>
);

const LeagueName = (props: {
	matchKind: FootballMatch['kind'];
	name: string;
	url?: string;
}) => (
	<>
		<span
			style={{
				color: palette(primaryText(props.matchKind)),
				'--live-circle-display':
					props.matchKind === 'Live' ? 'inline-block' : 'none',
			}}
			css={{
				...textSansBold14Object,
				display: 'inline-flex',
				alignItems: 'center',
				[until.leftCol]: {
					'&:before': {
						content: '""',
						display: 'var(--live-circle-display)',
						borderRadius: '100%',
						marginRight: space[1],
						width: 12,
						height: 12,
						backgroundColor: palette(
							'--football-match-header-live-primary-text',
						),
						opacity: 0.6,
					},
				},
				[from.leftCol]: {
					...textSansBold17Object,
					display: 'block',
				},
			}}
		>
			{props.url ? (
				<a
					href={props.url}
					css={{
						color: 'inherit',
						textDecoration: 'none',
						'&:hover': { textDecoration: 'underline' },
					}}
				>
					{props.name}
				</a>
			) : (
				props.name
			)}
		</span>
		<span
			css={{
				[from.leftCol]: {
					display: 'none',
				},
			}}
		>
			{' '}
			•{' '}
		</span>
	</>
);

const MatchStatus = (props: { match: FootballMatch; edition: EditionId }) => {
	const kickOffFormatter = useMemo(
		() => kickOffFormatterForEdition(props.edition),
		[props.edition],
	);

	switch (props.match.kind) {
		case 'Fixture':
			return kickOffFormatter.format(props.match.kickOff);
		case 'Live':
			return <span css={textSansBold14Object}>{props.match.status}</span>;
		case 'Result':
			return 'FT';
	}
};

const kickOffFormatterForEdition = (edition: EditionId): Intl.DateTimeFormat =>
	new Intl.DateTimeFormat(getLocaleFromEdition(edition), {
		hour: 'numeric',
		minute: 'numeric',
		hour12: true,
		day: 'numeric',
		month: 'short',
		timeZoneName: 'short',
		timeZone: getTimeZoneFromEdition(edition),
	});

const Teams = (props: { match: FootballMatch; baseUrl: string }) => (
	<div
		css={{
			'&': css(grid.column.centre),
			display: 'flex',
			paddingTop: space[2],
			paddingBottom: space[3],
			[from.leftCol]: {
				'&': css(grid.column.centre),
				paddingTop: 0,
				paddingBottom: space[5],
			},
		}}
	>
		<Team team="homeTeam" match={props.match} baseUrl={props.baseUrl} />
		<Team team="awayTeam" match={props.match} baseUrl={props.baseUrl} />
	</div>
);

const Team = (props: {
	team: 'homeTeam' | 'awayTeam';
	match: FootballMatch;
	baseUrl: string;
}) => (
	<div
		css={{
			flex: '1 1 50%',
			wordBreak: 'break-word',
			borderLeftStyle: 'solid',
			borderLeftColor: 'var(--border-left-colour)',
			'&:last-of-type': {
				paddingLeft: space[2],
				borderLeftWidth: 1,
			},
			[from.leftCol]: {
				paddingTop: space[3],
				position: 'relative',
				'&:first-of-type::before': {
					content: '""',
					top: 0,
					left: -10,
					width: 1,
					backgroundColor: 'var(--border-left-colour)',
					position: 'absolute',
					height: '100%',
				},
			},
		}}
		style={{
			'--border-left-colour': palette(border(props.match.kind)),
		}}
	>
		<TeamName
			name={props.match[props.team].name}
			teamUrl={props.match[props.team].teamUrl}
			baseUrl={props.baseUrl}
		/>
		<span
			css={{
				display: 'flex',
				// Creates a new stacking context for z-index.
				isolation: 'isolate',
				flexDirection: 'row-reverse',
				justifyContent: 'start',
			}}
		>
			{props.match.kind !== 'Fixture' ? (
				<Score
					score={props.match[props.team].score}
					matchKind={props.match.kind}
				/>
			) : null}
			<Crest paID={props.match[props.team].paID} />
		</span>
		{props.match.kind !== 'Fixture' ? (
			<Scorers
				scorers={props.match[props.team].scorers}
				matchKind={props.match.kind}
			/>
		) : null}
	</div>
);

const TeamName = (props: {
	name: string;
	teamUrl?: string;
	baseUrl: string;
}) => (
	<p
		css={{
			...headlineBold20Object,
			paddingBottom: space[2],
			[from.leftCol]: headlineBold24Object,
		}}
	>
		{props.teamUrl ? (
			<a
				href={`${props.baseUrl}${props.teamUrl}`}
				css={{
					color: 'inherit',
					textDecoration: 'none',
					'&:hover': { textDecoration: 'underline' },
				}}
			>
				{props.name}
			</a>
		) : (
			props.name
		)}
	</p>
);

const Crest = (props: { paID: string }) => (
	<picture
		css={{
			...circleStyles,
			backgroundColor: 'white',
			padding: space[1],
			// Ensures the crest is rendered on top of the score
			transform: 'translateX(0)',
		}}
	>
		<TeamCrest
			sport={'football'}
			teamId={props.paID}
			altText=""
			width={40}
			css={{
				maxWidth: 40,
				maxHeight: 40,
			}}
		/>
	</picture>
);

/**
 * This uses `role="img"` because the score can be made up of multiple inline
 * SVGs used in combination. For example, a 1 and a 2 are combined to make 12.
 * We can't use the `img` tag because the SVGs are inline, and we can't use an
 * SVG `title` tag because that would only work for a single number, not a
 * combined one.
 *
 * https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/img_role
 */
const Score = (props: { score: number; matchKind: FootballMatch['kind'] }) => (
	<span
		role="img"
		aria-label={`Score: ${props.score}`}
		css={{
			...circleStyles,
			borderWidth: 1,
			borderStyle: 'solid',
			transform: 'translateX(-10px)',
			svg: {
				fill: 'var(--svg-fill)',
				height: 30,
			},
			paddingLeft: 4,
			// For when there are two numbers.
			'& > :nth-of-type(2)': {
				marginLeft: -10,
			},
		}}
		style={{
			borderColor: palette(border(props.matchKind)),
			'--svg-fill': palette(primaryText(props.matchKind)),
		}}
	>
		<ScoreNumber score={props.score} />
	</span>
);

const circleStyles = {
	borderRadius: '100%',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	width: 60,
	height: 60,
};

const ScoreNumber = (props: { score: number }) => {
	if (!Number.isInteger(props.score) || props.score < 0) {
		return null;
	} else if (props.score < 10) {
		return <BigNumber index={props.score} />;
	} else {
		return (
			<>
				<ScoreNumber score={Math.trunc(props.score / 10)} />
				<ScoreNumber score={props.score % 10} />
			</>
		);
	}
};

const Scorers = (props: {
	scorers: Scorer[];
	matchKind: FootballMatch['kind'];
}) =>
	props.scorers.length === 0 ? null : (
		<ul
			css={{
				...textSans14Object,
				paddingTop: space[2],
				[from.leftCol]: textSans15Object,
			}}
		>
			{props.scorers.map(({ name, time, otherInfo }) => {
				return (
					<li
						key={name + time + otherInfo}
						css={{ paddingBottom: space[1] }}
					>
						{name}
						<span
							css={css({
								...textSans12Object,
								display: 'inline-block',
								marginLeft: space[1],
								padding: `1px ${space[1]}px`,
								border: `1px solid ${palette(border(props.matchKind))}`,
								borderRadius: 10,
								minWidth: space[6],
								color: `${palette(scoreSecondaryText(props.matchKind))}`,
								textAlign: 'center',
							})}
						>
							{time && (
								<span
									css={css({
										...textSansBold12Object,
									})}
								>
									{time}&apos;
								</span>
							)}
							{otherInfo && ` ${otherInfo}`}
						</span>
					</li>
				);
			})}
		</ul>
	);

const Comment = (props: { match: FootballMatch }) => {
	if (props.match.kind === 'Fixture') {
		return null;
	}

	if (props.match.comment === undefined || props.match.comment === '') {
		return null;
	}

	return (
		<div
			css={{
				'&': css(grid.column.centre),
				paddingBottom: space[3],
				[from.leftCol]: {
					paddingLeft: 10,
					paddingBottom: space[5],
				},
			}}
		>
			<p
				css={{
					...textSansItalic14Object,
					[from.leftCol]: textSansItalic15Object,
				}}
			>
				{props.match.comment}
			</p>
		</div>
	);
};
