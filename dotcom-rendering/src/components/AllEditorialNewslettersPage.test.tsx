import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import {
	newslettersPageRedesignExperiment,
	newslettersPageRedesignParticipation,
} from '../lib/newslettersPageRedesignExperiment';
import type { DCRNewslettersPageType } from '../types/newslettersPage';
import { AllEditorialNewslettersPage } from './AllEditorialNewslettersPage';
import { ConfigProvider } from './ConfigContext';

const reportedABTests = jest.fn();

jest.mock('../layouts/AllEditorialNewslettersPageLayout', () => ({
	AllEditorialNewslettersPageLayout: () => <div>existing page</div>,
}));
jest.mock('../layouts/NewslettersPageRedesignLayout', () => ({
	NewslettersPageRedesignLayout: () => <div>redesigned page</div>,
}));
jest.mock('./Island', () => ({
	Island: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
jest.mock('./AlreadyVisited.island', () => ({ AlreadyVisited: () => null }));
jest.mock('./FocusStyles.island', () => ({ FocusStyles: () => null }));
jest.mock('./Metrics.island', () => ({ Metrics: () => null }));
jest.mock('./SetABTests.island', () => ({
	SetABTests: ({
		serverSideABTests,
	}: {
		serverSideABTests: Record<string, string>;
	}) => {
		reportedABTests(serverSideABTests);
		return null;
	},
}));

const renderPage = (serverSideABTests: Record<string, string>) =>
	render(
		<ConfigProvider
			value={{
				renderingTarget: 'Web',
				darkModeAvailable: false,
				assetOrigin: '/',
				editionId: 'UK',
			}}
		>
			<AllEditorialNewslettersPage
				NAV={{} as never}
				newslettersPage={
					{
						config: {
							switches: {},
							serverSideABTests,
						},
					} as unknown as DCRNewslettersPageType
				}
			/>
		</ConfigProvider>,
	);

describe('AllEditorialNewslettersPage', () => {
	beforeEach(() => reportedABTests.mockClear());

	it('renders the redesigned page for the variant', () => {
		renderPage(
			newslettersPageRedesignParticipation(
				newslettersPageRedesignExperiment.variant,
			),
		);
		expect(screen.getByText('redesigned page')).toBeInTheDocument();
		expect(screen.queryByText('existing page')).not.toBeInTheDocument();
	});

	it('renders the existing page for control', () => {
		renderPage(
			newslettersPageRedesignParticipation(
				newslettersPageRedesignExperiment.control,
			),
		);
		expect(screen.getByText('existing page')).toBeInTheDocument();
		expect(screen.queryByText('redesigned page')).not.toBeInTheDocument();
	});

	it('renders the existing page when there is no assignment', () => {
		renderPage({});
		expect(screen.getByText('existing page')).toBeInTheDocument();
		expect(screen.queryByText('redesigned page')).not.toBeInTheDocument();
	});

	it.each([
		newslettersPageRedesignExperiment.variant,
		newslettersPageRedesignExperiment.control,
	])('reports the test name and %s group to Ophan', (group) => {
		renderPage(newslettersPageRedesignParticipation(group));
		expect(reportedABTests).toHaveBeenLastCalledWith({
			'newsletters-page-redesign': group,
		});
	});
});
