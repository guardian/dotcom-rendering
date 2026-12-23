import { render } from '@testing-library/react';
import { submitComponentEvent } from '../client/ophan/ophan';
import { useIsInView } from '../lib/useIsInView';
import type { Newsletter } from '../types/content';
import { ConfigProvider } from './ConfigContext';
import { NewsletterCard } from './NewsletterCard';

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

const setCardInView = (isInView: boolean) => {
	mockUseIsInView.mockReturnValue([isInView, jest.fn()] as ReturnType<
		typeof useIsInView
	>);
};

const newsletter: Newsletter = {
	listId: 1,
	identityName: 'morning-briefing',
	name: 'First Edition',
	description: 'First Edition description',
	frequency: 'Weekly',
	successDescription: '',
	theme: 'news',
	group: 'News in depth',
};

const renderCard = (abTest?: { name: string; variant: string }) =>
	render(
		<ConfigProvider
			value={{
				renderingTarget: 'Web',
				darkModeAvailable: false,
				assetOrigin: '/',
				editionId: 'UK',
			}}
		>
			<NewsletterCard
				newsletter={newsletter}
				groupTitle="News in depth"
				cardPosition={1}
				carouselPosition={2}
				abTest={abTest}
			/>
		</ConfigProvider>,
	);

describe('NewsletterCard', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		setCardInView(false);
	});

	it('does not send a card seen event before the card is in view', () => {
		renderCard();

		expect(mockSubmitComponentEvent).not.toHaveBeenCalled();
	});

	it('sends the same card seen event as before when no abTest is given', () => {
		setCardInView(true);
		renderCard();

		expect(mockSubmitComponentEvent).toHaveBeenCalledTimes(1);
		const [event, renderingTarget] =
			mockSubmitComponentEvent.mock.calls[0]!;
		expect(renderingTarget).toBe('Web');
		expect(event).toEqual({
			component: {
				componentType: 'CARD',
				id: 'DCR NewsletterCard morning-briefing',
			},
			action: 'VIEW',
			value: expect.any(String),
		});
		expect(event).not.toHaveProperty('abTest');
		expect(JSON.parse(event.value ?? '{}')).toMatchObject({
			eventDescription: 'card-viewed',
			newsletterId: 'morning-briefing',
			carousel: 'News in depth',
			cardPosition: 1,
			carouselPosition: 2,
		});
	});

	it('adds the abTest to the card seen event, leaving the payload unchanged', () => {
		const abTest = {
			name: 'newsletters-page-redesign',
			variant: 'control',
		};
		setCardInView(true);
		renderCard(abTest);

		expect(mockSubmitComponentEvent).toHaveBeenCalledTimes(1);
		const [event] = mockSubmitComponentEvent.mock.calls[0]!;
		expect(event).toMatchObject({
			component: {
				componentType: 'CARD',
				id: 'DCR NewsletterCard morning-briefing',
			},
			action: 'VIEW',
			abTest,
		});
		const payload = JSON.parse(event.value ?? '{}') as Record<
			string,
			unknown
		>;
		expect(payload).toMatchObject({
			eventDescription: 'card-viewed',
			newsletterId: 'morning-briefing',
		});
		expect(payload).not.toHaveProperty('abTest');
	});
});
