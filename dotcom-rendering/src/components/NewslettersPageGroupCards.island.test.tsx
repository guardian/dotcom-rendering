import '@testing-library/jest-dom';
import { render, screen, within } from '@testing-library/react';
import { submitComponentEvent } from '../client/ophan/ophan';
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
				abTestVariant="variant"
			/>
		</ConfigProvider>,
	);

describe('NewslettersPageGroupCards', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		setCardsInView(false);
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

	it('only sends the card seen event once per card', () => {
		setCardsInView(true);
		const { rerender } = renderCards();

		rerender(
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
					abTestVariant="variant"
				/>
			</ConfigProvider>,
		);

		expect(mockSubmitComponentEvent).toHaveBeenCalledTimes(2);
	});
});
