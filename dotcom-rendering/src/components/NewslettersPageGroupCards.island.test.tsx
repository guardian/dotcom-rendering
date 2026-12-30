import '@testing-library/jest-dom';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { submitComponentEvent } from '../client/ophan/ophan';
import {
	clearSelection,
	setSelectionLocked,
} from '../lib/newslettersPageSelection';
import { useIsInView } from '../lib/useIsInView';
import type { Newsletter } from '../types/content';
import { ConfigProvider } from './ConfigContext';
import { NewslettersPageGroupCards } from './NewslettersPageGroupCards.island';

jest.mock('../client/ophan/ophan', () => ({
	submitComponentEvent: jest.fn(),
}));

jest.mock('../lib/useIsInView', () => ({
	useIsInView: jest.fn(),
}));

const mockUseIsInView = useIsInView as jest.MockedFunction<typeof useIsInView>;
const mockSubmitComponentEvent = submitComponentEvent as jest.MockedFunction<
	typeof submitComponentEvent
>;

const setCardsInView = (isInView: boolean) => {
	mockUseIsInView.mockReturnValue([isInView, jest.fn()] as ReturnType<
		typeof useIsInView
	>);
};

const makeNewsletter = (identityName: string, name: string): Newsletter => ({
	listId: 1,
	identityName,
	name,
	description: `${name} description`,
	frequency: 'Weekly',
	successDescription: '',
	theme: 'news',
	group: 'News in depth',
});

const newsletters = [
	makeNewsletter('morning-briefing', 'First Edition'),
	makeNewsletter('saturday-edition', 'Saturday Edition'),
];

const renderCards = () =>
	render(
		<ConfigProvider
			value={{
				renderingTarget: 'Web',
				darkModeAvailable: false,
				assetOrigin: '/',
				editionId: 'UK',
			}}
		>
			<NewslettersPageGroupCards
				groupTitle="News in depth"
				groupPosition={2}
				newsletters={newsletters}
			/>
		</ConfigProvider>,
	);

describe('NewslettersPageGroupCards', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		setCardsInView(false);
	});

	afterEach(() => {
		act(() => setSelectionLocked(false));
		act(clearSelection);
	});

	it('renders every newsletter in the group, in order, without a carousel', () => {
		renderCards();

		const items = within(screen.getByRole('list')).getAllByRole('listitem');
		expect(items).toHaveLength(2);
		expect(
			within(items[0]!).getByRole('heading', { name: 'First Edition' }),
		).toBeInTheDocument();
		expect(
			within(items[1]!).getByRole('heading', {
				name: 'Saturday Edition',
			}),
		).toBeInTheDocument();
	});

	it('does not send a card seen event before the card is in view', () => {
		renderCards();

		expect(mockSubmitComponentEvent).not.toHaveBeenCalled();
	});

	it('sends a card seen event with the section, position and A/B test', () => {
		setCardsInView(true);
		renderCards();

		expect(mockSubmitComponentEvent).toHaveBeenCalledTimes(2);

		const [event, renderingTarget] =
			mockSubmitComponentEvent.mock.calls[1]!;
		expect(renderingTarget).toBe('Web');
		expect(event).toMatchObject({
			component: {
				componentType: 'CARD',
				id: 'DCR NewsletterCard saturday-edition',
			},
			action: 'VIEW',
			abTest: { name: 'newsletters-page-redesign', variant: 'variant' },
		});
		expect(JSON.parse(event.value ?? '{}')).toMatchObject({
			eventDescription: 'card-viewed',
			newsletterId: 'saturday-edition',
			carousel: 'News in depth',
			cardPosition: 1,
			carouselPosition: 2,
		});
	});

	it('selects and deselects a newsletter with the card button', () => {
		renderCards();

		fireEvent.click(
			screen.getByRole('button', { name: 'Sign up to First Edition' }),
		);

		const selected = screen.getByRole('button', {
			name: 'First Edition selected',
		});
		expect(selected).toHaveAttribute('aria-pressed', 'true');
		expect(
			screen.getByRole('button', {
				name: 'Sign up to Saturday Edition',
			}),
		).toHaveAttribute('aria-pressed', 'false');

		fireEvent.click(selected);

		expect(
			screen.getByRole('button', { name: 'Sign up to First Edition' }),
		).toHaveAttribute('aria-pressed', 'false');
	});

	it('disables the card buttons while the selection is locked', () => {
		renderCards();
		act(() => setSelectionLocked(true));

		const button = screen.getByRole('button', {
			name: 'Sign up to First Edition',
		});
		fireEvent.click(button);

		expect(button).toHaveAttribute('aria-disabled', 'true');
		expect(button).toHaveAttribute('aria-pressed', 'false');
		expect(submitComponentEvent).not.toHaveBeenCalled();
	});

	it('tracks selecting and deselecting with the section and A/B test', () => {
		renderCards();

		fireEvent.click(
			screen.getByRole('button', { name: 'Sign up to First Edition' }),
		);
		fireEvent.click(
			screen.getByRole('button', { name: 'First Edition selected' }),
		);

		expect(mockSubmitComponentEvent).toHaveBeenCalledTimes(2);

		const values = mockSubmitComponentEvent.mock.calls.map(([event]) => {
			expect(event).toMatchObject({
				component: {
					componentType: 'CARD',
					id: 'DCR NewsletterCard morning-briefing',
				},
				action: 'CLICK',
				abTest: {
					name: 'newsletters-page-redesign',
					variant: 'variant',
				},
			});
			return JSON.parse(event.value ?? '{}') as Record<string, unknown>;
		});
		expect(values[0]).toMatchObject({
			eventDescription: 'newsletter-selected',
			newsletterId: 'morning-briefing',
			section: 'News in depth',
		});
		expect(values[1]).toMatchObject({
			eventDescription: 'newsletter-deselected',
		});
	});
});
