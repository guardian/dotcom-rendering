import { Global } from '@emotion/react';
import { StrictMode } from 'react';
import { AllEditorialNewslettersPageLayout } from '../layouts/AllEditorialNewslettersPageLayout';
import { NewslettersPageRedesignLayout } from '../layouts/NewslettersPageRedesignLayout';
import { ArticleDesign, ArticleDisplay, Pillar } from '../lib/articleFormat';
import { isNewslettersPageRedesignEnabled } from '../lib/newslettersPageRedesignExperiment';
import { rootStyles } from '../lib/rootStyles';
import type { NavType } from '../model/extract-nav';
import type { DCRNewslettersPageType } from '../types/newslettersPage';
import { AdmiralScript } from './AdmiralScript.island';
import { AlreadyVisited } from './AlreadyVisited.island';
import { useConfig } from './ConfigContext';
import { FocusStyles } from './FocusStyles.island';
import { Island } from './Island';
import { Metrics } from './Metrics.island';
import { SetABTests } from './SetABTests.island';
import { SkipTo } from './SkipTo';

type Props = {
	newslettersPage: DCRNewslettersPageType;
	NAV: NavType;
};

/**
 * @description
 * AllEditorialNewslettersPage is a high level wrapper for the
 * editorial newsletters page on Dotcom. Sets strict mode and some globals
 *
 * @param {Props} props
 * @param {DCRNewslettersPageType} props.newslettersPage - The newsletters JSON data
 * @param {NAVType} props.NAV - The nav JSON data
 * */
export const AllEditorialNewslettersPage = ({
	newslettersPage,
	NAV,
}: Props) => {
	/* We use this as our "base" or default format */
	const format = {
		display: ArticleDisplay.Standard,
		design: ArticleDesign.Standard,
		theme: Pillar.News,
	};

	const { darkModeAvailable } = useConfig();

	const isRedesign = isNewslettersPageRedesignEnabled(newslettersPage.config);

	return (
		<StrictMode>
			<Global styles={rootStyles(format, darkModeAvailable)} />
			<SkipTo id="maincontent" label="Skip to main content" />
			<SkipTo id="navigation" label="Skip to navigation" />
			<Island priority="feature" defer={{ until: 'idle' }}>
				<AlreadyVisited />
			</Island>
			<Island priority="feature" defer={{ until: 'idle' }}>
				<AdmiralScript />
			</Island>
			<Island priority="feature" defer={{ until: 'idle' }}>
				<FocusStyles />
			</Island>
			<Island priority="critical">
				<Metrics
					commercialMetricsEnabled={
						!!newslettersPage.config.switches.commercialMetrics
					}
				/>
			</Island>
			<Island priority="critical">
				<SetABTests
					serverSideABTests={newslettersPage.config.serverSideABTests}
				/>
			</Island>
			{isRedesign ? (
				<NewslettersPageRedesignLayout
					newslettersPage={newslettersPage}
					NAV={NAV}
				/>
			) : (
				<AllEditorialNewslettersPageLayout
					newslettersPage={newslettersPage}
					NAV={NAV}
				/>
			)}
		</StrictMode>
	);
};
