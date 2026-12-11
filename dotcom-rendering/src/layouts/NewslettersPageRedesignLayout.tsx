import { css } from '@emotion/react';
import { palette as sourcePalette, space } from '@guardian/source/foundations';
import { Footer } from '../components/Footer';
import { Masthead } from '../components/Masthead/Masthead';
import { Section } from '../components/Section';
import { getContributionsServiceUrl } from '../lib/contributions';
import type { NavType } from '../model/extract-nav';
import type { DCRNewslettersPageType } from '../types/newslettersPage';

type Props = {
	newslettersPage: DCRNewslettersPageType;
	NAV: NavType;
};

const placeholderStyles = css`
	padding: ${space[6]}px 0;
`;

/**
 * Placeholder layout for the redesigned `/email-newsletters` page.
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

			<main data-layout="NewslettersPageRedesignLayout" id="maincontent">
				<Section>
					<div css={placeholderStyles}>
						<h1>Newsletters</h1>
						<p>The new newsletters page is coming soon.</p>
					</div>
				</Section>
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
