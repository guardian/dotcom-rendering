import type { ComponentEvent } from '@guardian/ophan-tracker-js';
import type { Inline1Props } from '@guardian/support-dotcom-components/dist/shared/types/props/inline1';
import { act, screen, waitFor } from '@testing-library/react';
import { SupporterRevenue } from '../components/marketing/inline1/SupporterRevenue';
import {
	supportProps as inline1Props,
	newsletterProps,
} from '../components/marketing/inline1/utils/storybook';
import type { Config } from '../types/configContext';
import { inline1SdcListener } from './inline1SdcListener';
import { getConfig } from './islands/getConfig';
import { submitComponentEvent } from './ophan/ophan';

jest.mock('../components/marketing/inline1/SupporterRevenue', () => ({
	SupporterRevenue: jest.fn(() => <div data-testid="supporter-revenue" />),
}));

jest.mock('../components/marketing/inline1/Newsletter', () => ({
	Newsletter: () => <div data-testid="newsletter" />,
}));

jest.mock('../components/marketing/inline1/Puzzles', () => ({
	Puzzles: () => <div data-testid="puzzles" />,
}));

jest.mock('./islands/getConfig');
jest.mock('./ophan/ophan');

const mockConfig = {
	renderingTarget: 'Web',
	darkModeAvailable: false,
	assetOrigin: '/',
	editionId: 'UK',
} satisfies Config;

const SLOT_ID = 'dfp-ad--inline1';

const puzzlesProps: Inline1Props = {
	...inline1Props,
	variant: {
		name: 'Inline1PuzzlesMessage',
		uuid: 'fd5d98a0-a015-4df9-bc23-20bda68f35dd',
		message: { type: 'Inline1PuzzlesMessage' },
	},
};

const messages = [
	{ name: 'support', props: inline1Props, testId: 'supporter-revenue' },
	{ name: 'newsletter', props: newsletterProps, testId: 'newsletter' },
	{ name: 'puzzles', props: puzzlesProps, testId: 'puzzles' },
];

const addSlot = () => {
	document.body.innerHTML = `<div id="${SLOT_ID}">ad</div>`;
	return document.getElementById(SLOT_ID) as HTMLElement;
};

const dispatch = (slot: HTMLElement, props: Inline1Props, bid?: string) =>
	slot.dispatchEvent(
		new CustomEvent('commercial.sdc-render', {
			bubbles: true,
			detail: { props, bid },
		}),
	);

describe('inline1SdcListener', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		document.body.innerHTML = '';
		delete window.guardian.commercial?.sdc;
		jest.mocked(getConfig).mockReturnValue(mockConfig);
	});

	it.each([
		{ beforeSetup: true, bid: '1.20' },
		{ beforeSetup: false, bid: '1.20' },
		{ beforeSetup: true, bid: '0.00' },
		{ beforeSetup: false, bid: '0.00' },
		{ beforeSetup: true, bid: undefined },
		{ beforeSetup: false, bid: undefined },
	])(
		'tracks the SDC bid $bid with beforeSetup=$beforeSetup',
		async ({ beforeSetup, bid }) => {
			const slot = addSlot();
			const props = {
				...inline1Props,
				variant: { ...inline1Props.variant, bidScore: 1 },
			};
			if (beforeSetup) {
				(window.guardian.commercial ??= {}).sdc = {
					inline1: { slotId: SLOT_ID, props, bid },
				};
				await act(() => inline1SdcListener());
			} else {
				await inline1SdcListener();
				act(() => void dispatch(slot, props, bid));
			}

			await waitFor(() =>
				expect(
					screen.getByTestId('supporter-revenue'),
				).toBeInTheDocument(),
			);
			const renderedProps =
				jest.mocked(SupporterRevenue).mock.calls[0]?.[0];
			expect(renderedProps?.submitComponentEvent).toBeDefined();
			const event: ComponentEvent = {
				action: 'INSERT',
				component: { componentType: 'ACQUISITIONS_OTHER' },
			};
			await renderedProps?.submitComponentEvent?.(event);
			expect(submitComponentEvent).toHaveBeenCalledWith(
				bid === undefined ? event : { ...event, value: bid },
				'Web',
			);
			expect(event).not.toHaveProperty('value');

			for (const action of ['VIEW', 'CLICK'] as const) {
				await renderedProps?.submitComponentEvent?.({
					...event,
					action,
				});
				expect(submitComponentEvent).toHaveBeenLastCalledWith(
					{ ...event, action },
					'Web',
				);
			}
		},
	);

	it.each(messages)(
		'renders $name requested before listener setup',
		async ({ props, testId }) => {
			addSlot();
			(window.guardian.commercial ??= {}).sdc = {
				inline1: { slotId: SLOT_ID, props },
			};

			await act(() => inline1SdcListener());

			await waitFor(() =>
				expect(screen.getByTestId(testId)).toBeInTheDocument(),
			);
		},
	);

	it.each(messages)(
		'renders $name requested after listener setup',
		async ({ props, testId }) => {
			const slot = addSlot();
			await inline1SdcListener();

			act(() => void dispatch(slot, props));

			await waitFor(() =>
				expect(screen.getByTestId(testId)).toBeInTheDocument(),
			);
		},
	);

	it('renders nothing when no request', async () => {
		addSlot();

		await act(async () => {
			await inline1SdcListener();
		});

		expect(
			screen.queryByTestId('supporter-revenue'),
		).not.toBeInTheDocument();
		expect(document.getElementById(SLOT_ID)).toHaveTextContent('ad');
	});

	it('preserves a supplied event callback while adding the SDC bid', async () => {
		const slot = addSlot();
		const callback = jest.fn<Promise<void>, [ComponentEvent]>();
		await inline1SdcListener();
		act(
			() =>
				void dispatch(
					slot,
					{ ...inline1Props, submitComponentEvent: callback },
					'1.20',
				),
		);
		await waitFor(() =>
			expect(screen.getByTestId('supporter-revenue')).toBeInTheDocument(),
		);
		const renderedProps = jest.mocked(SupporterRevenue).mock.calls[0]?.[0];
		expect(renderedProps?.submitComponentEvent).toBeDefined();
		const event: ComponentEvent = {
			action: 'INSERT',
			component: { componentType: 'ACQUISITIONS_OTHER' },
		};
		await renderedProps?.submitComponentEvent?.(event);

		expect(callback).toHaveBeenCalledWith({ ...event, value: '1.20' });
		expect(submitComponentEvent).not.toHaveBeenCalled();
	});
});
