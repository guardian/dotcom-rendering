import type { AbTest } from '@guardian/ophan-tracker-js';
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

const renderCard = (abTest?: AbTest) =>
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
	const timestamp = Date.UTC(2026, 11, 23);

	beforeEach(() => {
		jest.clearAllMocks();
		jest.spyOn(Date, 'now').mockReturnValue(timestamp);
		setCardInView(false);
	});

	afterEach(() => jest.restoreAllMocks());

	it('does not send a card seen event before the card is in view', () => {
		renderCard();

		expect(mockSubmitComponentEvent).not.toHaveBeenCalled();
	});

	it.each([
		{ assignment: 'no assignment', abTest: undefined },
		{
			assignment: 'control',
			abTest: { name: 'newsletters-page-redesign', variant: 'control' },
		},
	])('preserves the card seen payload with $assignment', ({ abTest }) => {
		setCardInView(true);
		renderCard(abTest);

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
			...(abTest && { abTest }),
		});
		expect(JSON.parse(event.value ?? '{}')).toEqual({
			eventDescription: 'card-viewed',
			newsletterId: 'morning-briefing',
			carousel: 'News in depth',
			cardPosition: 1,
			carouselPosition: 2,
			timestamp,
		});
	});
});
