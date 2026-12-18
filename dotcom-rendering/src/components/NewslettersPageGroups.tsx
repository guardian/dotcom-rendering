import { css } from '@emotion/react';
import {
	from,
	space,
	textSans15,
	textSansBold20,
	until,
} from '@guardian/source/foundations';
import { getNewslettersPageSections } from '../lib/newslettersPageSections';
import { palette } from '../palette';
import type { GroupedNewsletters } from '../types/newslettersPage';
import { Island } from './Island';
import { NewslettersPageGroupCards } from './NewslettersPageGroupCards.island';
import { Section } from './Section';

type Props = {
	groupedNewsletters: GroupedNewsletters;
};

const titleStyles = css`
	margin: 0;
	${textSansBold20};
	color: ${palette('--newsletters-page-header-text')};
	overflow-wrap: break-word;
`;
const subtitleStyles = css`
	margin: 0;
	${textSans15};
	color: ${palette('--newsletters-page-card-description')};
`;
/** Below wide the title sits above the grid */
const aboveGridStyles = css`
	margin-bottom: ${space[3]}px;
	${from.phablet} {
		margin-bottom: ${space[5]}px;
	}
	${from.desktop} {
		margin-bottom: ${space[2]}px;
	}
	${from.wide} {
		display: none;
	}
`;
/** From wide the title is in the left column, level with the cards */
const leftColumnStyles = css`
	padding-top: ${space[2]}px;

	${until.wide} {
		display: none;
	}
`;
/**
 * Replaces Section's vertical margins with the spacing from the design.
 *
 * From wide, a vertical line separates the title column from the cards,
 * stopping short of the section's horizontal rules.
 */
const contentStyles = css`
	position: relative;
	padding-top: ${space[2]}px;
	padding-bottom: ${space[10]}px;

	${from.phablet} {
		padding-bottom: ${space[6]}px;
	}

	${from.wide} {
		::before {
			content: '';
			position: absolute;
			top: ${space[2]}px;
			bottom: ${space[6]}px;
			left: -${space[5] / 2}px;
			width: 1px;
			background-color: ${palette('--newsletters-page-card-border')};
		}
	}
`;

type TitleProps = {
	title: string;
	subtitle?: string;
};
/**
 * `Section`'s own title is a larger headline style than the design, so it
 * isn't used here.
 */
const SectionTitle = ({ title, subtitle }: TitleProps) => (
	<>
		<h2 css={titleStyles}>{title}</h2>
		{subtitle !== undefined && subtitle !== '' && (
			<p css={subtitleStyles}>{subtitle}</p>
		)}
	</>
);
/**
 * Every newsletter, listed under its topic heading in the order configured
 * for the reader's edition. Unlike the existing page there are no carousels:
 * each section shows all of its newsletters in a responsive grid.
 */
export const NewslettersPageGroups = ({ groupedNewsletters }: Props) => (
	<>
		{getNewslettersPageSections(groupedNewsletters).map(
			(section, index) => (
				<Section
					// Titles aren't unique, but every section has a newsletter
					key={section.newsletters[0]?.identityName ?? section.title}
					leftContent={
						section.title !== '' && (
							<div css={leftColumnStyles}>
								<SectionTitle
									title={section.title}
									subtitle={section.subtitle}
								/>
							</div>
						)
					}
					ophanComponentName="newsletters-page-topic"
					ophanComponentLink={section.title || undefined}
					hideLeftColUntilWide={true}
					verticalMargins={false}
					topBorderColour={palette(
						'--newsletters-page-section-border',
					)}
				>
					<div css={contentStyles}>
						{section.title !== '' && (
							<div css={aboveGridStyles}>
								<SectionTitle
									title={section.title}
									subtitle={section.subtitle}
								/>
							</div>
						)}
						<Island priority="feature" defer={{ until: 'visible' }}>
							<NewslettersPageGroupCards
								groupTitle={section.title}
								groupPosition={index}
								newsletters={section.newsletters}
							/>
						</Island>
					</div>
				</Section>
			),
		)}
	</>
);
