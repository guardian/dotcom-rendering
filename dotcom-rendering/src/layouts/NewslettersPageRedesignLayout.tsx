import { palette as sourcePalette } from '@guardian/source/foundations';
import { Footer } from '../components/Footer';
import { Island } from '../components/Island';
import { Masthead } from '../components/Masthead/Masthead';
import { NewslettersPageGroups } from '../components/NewslettersPageGroups';
import { NewslettersPageHeader } from '../components/NewslettersPageHeader';
import { NewslettersPageSignUpTray } from '../components/NewslettersPageSignUpTray.island';
import { Section } from '../components/Section';
import { getContributionsServiceUrl } from '../lib/contributions';
import { getNewslettersPageRecaptchaSettings } from '../lib/newslettersPageRecaptcha';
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

	const recaptcha = getNewslettersPageRecaptchaSettings(config);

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
				<NewslettersPageGroups
					groupedNewsletters={newslettersPage.groupedNewsletters}
				/>
			</main>

			<Island priority="feature" defer={{ until: 'idle' }}>
				<NewslettersPageSignUpTray
					useReCaptcha={recaptcha.useReCaptcha}
					visibleRecaptcha={recaptcha.visibleRecaptcha}
					captchaSiteKey={recaptcha.captchaSiteKey}
				/>
			</Island>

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
