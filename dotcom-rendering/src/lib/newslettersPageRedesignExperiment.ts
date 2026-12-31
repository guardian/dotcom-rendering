import type { AbTest } from '@guardian/ophan-tracker-js';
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
/**
 * The test name and group to attach to Ophan component events, so they can be
 * split by group. `undefined` for readers who aren't in the test, so their
 * events stay exactly as they were.
 */
export const getNewslettersPageRedesignAbTest = ({
	serverSideABTests,
}: NewslettersPageRedesignConfig): AbTest | undefined => {
	const group = serverSideABTests[newslettersPageRedesignExperiment.name];
	return group === newslettersPageRedesignExperiment.control ||
		group === newslettersPageRedesignExperiment.variant
		? { name: newslettersPageRedesignExperiment.name, variant: group }
		: undefined;
};
