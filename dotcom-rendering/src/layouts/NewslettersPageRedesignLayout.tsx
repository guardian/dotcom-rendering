import { palette as sourcePalette } from '@guardian/source/foundations';
import { Footer } from '../components/Footer';
import { Masthead } from '../components/Masthead/Masthead';
import { NewslettersPageGroups } from '../components/NewslettersPageGroups';
import { NewslettersPageHeader } from '../components/NewslettersPageHeader';
import { Section } from '../components/Section';
import { getContributionsServiceUrl } from '../lib/contributions';
import type { NavType } from '../model/extract-nav';
import type { DCRNewslettersPageType } from '../types/newslettersPage';

type Props = {
	newslettersPage: DCRNewslettersPageType;
	NAV: NavType;
};

/**
 * Redesigned `/email-newsletters` page layout.
 *
 * Shown to readers in the variant group of the `newsletters-page-redesign`
 * A/B test. The new page will be built here, alongside the existing
 * `AllEditorialNewslettersPageLayout`, which stays untouched.
 */
export const NewslettersPageRedesignLayout = ({
	newslettersPage,
	NAV,
}: Props) => {
	const { editionId, pageFooter, config } = newslettersPage;

	const contributionsServiceUrl = getContributionsServiceUrl(newslettersPage);

	return (
		<>
			<div data-print-layout="hide" id="bannerandheader">
				<Masthead
					nav={NAV}
					editionId={editionId}
					idUrl={config.idUrl}
					mmaUrl={config.mmaUrl}
					discussionApiUrl={config.discussionApiUrl}
					idApiUrl={config.idApiUrl}
					contributionsServiceUrl={contributionsServiceUrl}
					showSubNav={true}
					showSlimNav={false}
					hasPageSkin={false}
					hasPageSkinContentSelfConstrain={false}
					canonicalUrl={newslettersPage.canonicalUrl}
					showReaderRevenueLinks={false}
				/>
			</div>
			<main
				data-layout="NewslettersPageRedesignLayout"
				data-testid="newsletters-page-redesign"
				id="maincontent"
			>
				<NewslettersPageHeader
					newsletterCount={newslettersPage.groupedNewsletters.groups.reduce(
						(count, group) => count + group.newsletters.length,
						0,
					)}
					mmaUrl={config.mmaUrl}
				/>
				{/*
				 * The Featured section goes here, between the header and the
				 * topic navigation that `NewslettersPageGroups` starts with.
				 * Like the header, it should draw its own side and bottom
				 * borders from phablet up, as the topic navigation has no top
				 * rule.
				 */}
				<NewslettersPageGroups
					groupedNewsletters={newslettersPage.groupedNewsletters}
				/>
			</main>

			<Section
				fullWidth={true}
				padSides={false}
				backgroundColour={sourcePalette.brand[400]}
				borderColour={sourcePalette.brand[600]}
				showSideBorders={false}
				element="footer"
			>
				<Footer
					pageFooter={pageFooter}
					pillars={NAV.pillars}
					urls={NAV.readerRevenueLinks.footer}
					editionId={editionId}
					showReaderRevenueLinks={false}
				/>
			</Section>
		</>
	);
};
