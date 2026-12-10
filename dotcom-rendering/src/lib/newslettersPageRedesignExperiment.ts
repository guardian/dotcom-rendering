import type { ConfigType } from '../types/config';

/**
 * Server-side A/B test gating the redesigned `/email-newsletters` page.
 *
 * The name is used by analytics to filter results, so don't change it.
 * The test is defined in `ab-testing/config/abTests.ts`.
 */
export const newslettersPageRedesignExperiment = {
	name: 'newsletters-page-redesign',
	variant: 'variant',
	control: 'control',
} as const;

type NewslettersPageRedesignConfig = Pick<ConfigType, 'serverSideABTests'>;

/**
 * Whether the reader is in the variant group, and so should see the
 * redesigned newsletters page. Readers in control, or with no assignment,
 * see the existing page.
 */
export const isNewslettersPageRedesignEnabled = ({
	serverSideABTests,
}: NewslettersPageRedesignConfig): boolean =>
	serverSideABTests[newslettersPageRedesignExperiment.name] ===
	newslettersPageRedesignExperiment.variant;

export const newslettersPageRedesignParticipation = (
	group: string,
): Record<string, string> => ({
	[newslettersPageRedesignExperiment.name]: group,
});
