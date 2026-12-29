import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { submitComponentEvent } from '../client/ophan/ophan';
import {
	clearSelection,
	toggleNewsletter,
} from '../lib/newslettersPageSelection';
import { ConfigProvider } from './ConfigContext';
import { NewslettersPageSignUpTray } from './NewslettersPageSignUpTray.island';

jest.mock('../client/ophan/ophan', () => ({
	submitComponentEvent: jest.fn(),
}));

const mockSubmitComponentEvent = submitComponentEvent as jest.MockedFunction<
	typeof submitComponentEvent
>;

const newsletter = (identityName: string, name = identityName) => ({
	identityName,
	name,
	illustrationSquare: `https://media.guim.co.uk/${identityName}.jpg`,
});

const select = (...identityNames: string[]) => {
	for (const identityName of identityNames) {
		act(() => toggleNewsletter(newsletter(identityName)));
	}
};

const renderTray = () =>
	render(
		<ConfigProvider
			value={{
				renderingTarget: 'Web',
				darkModeAvailable: false,
				assetOrigin: '/',
				editionId: 'UK',
			}}
		>
			<main id="maincontent" />
			<NewslettersPageSignUpTray />
		</ConfigProvider>,
	);

const tray = () =>
	screen.queryByRole('region', { name: 'Selected newsletters' });

describe('NewslettersPageSignUpTray', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	afterEach(() => {
		act(clearSelection);
	});

	it('is hidden when no newsletters are selected', () => {
		renderTray();

		expect(tray()).not.toBeInTheDocument();
		expect(screen.getByRole('status')).toBeEmptyDOMElement();
	});

	it('appears with a summary when the first newsletter is selected', () => {
		renderTray();
		select('morning-briefing');

		expect(tray()).toBeInTheDocument();
		expect(tray()).toHaveTextContent('1 newsletter selected');
		expect(
			screen.getByRole('button', {
				name: 'Continue with 1 newsletter',
			}),
		).toBeInTheDocument();
		expect(
			screen.getByRole('button', { name: 'Clear all' }),
		).toBeInTheDocument();
		expect(tray()?.querySelectorAll('img')).toHaveLength(1);
	});

	it('shows two thumbnails and a count of the rest as more are selected', () => {
		renderTray();
		select('a', 'b', 'c', 'd', 'e', 'f');

		expect(tray()).toHaveTextContent('6 newsletters selected');
		expect(
			screen.getByRole('button', {
				name: 'Continue with 6 newsletters',
			}),
		).toBeInTheDocument();
		expect(tray()?.querySelectorAll('img')).toHaveLength(2);
		expect(tray()).toHaveTextContent('+4');
	});

	it('updates the summary when a newsletter is deselected', () => {
		renderTray();
		select('a', 'b');
		select('a');

		expect(tray()).toHaveTextContent('1 newsletter selected');
	});

	it('hides when the last newsletter is deselected', () => {
		renderTray();
		select('a');
		select('a');

		expect(tray()).not.toBeInTheDocument();
	});

	it('announces changes to the selection', () => {
		renderTray();
		select('a', 'b');

		expect(screen.getByRole('status')).toHaveTextContent(
			'2 newsletters selected',
		);

		select('a', 'b');

		expect(screen.getByRole('status')).toHaveTextContent(
			'No newsletters selected',
		);
	});

	it('clears the selection, hides and tracks the number cleared on "Clear all"', () => {
		renderTray();
		select('a', 'b', 'c');

		fireEvent.click(screen.getByRole('button', { name: 'Clear all' }));

		expect(tray()).not.toBeInTheDocument();
		expect(document.getElementById('maincontent')).toHaveFocus();
		expect(mockSubmitComponentEvent).toHaveBeenCalledTimes(1);

		const [event, renderingTarget] =
			mockSubmitComponentEvent.mock.calls[0]!;
		expect(renderingTarget).toBe('Web');
		expect(event).toMatchObject({
			component: {
				componentType: 'NEWSLETTER_SUBSCRIPTION',
				id: 'DCR NewslettersPageSignUpTray',
			},
			action: 'CLICK',
			abTest: { name: 'newsletters-page-redesign', variant: 'variant' },
		});
		expect(JSON.parse(event.value ?? '{}')).toMatchObject({
			eventDescription: 'clear-all',
			newslettersCleared: 3,
		});
	});
});
