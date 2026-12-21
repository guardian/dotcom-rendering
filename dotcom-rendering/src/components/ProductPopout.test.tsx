import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { examplePopoutProducts } from '../../fixtures/manual/productBlockElement';
import { ArticleDesign, ArticleDisplay, Pillar } from '../lib/articleFormat';
import { ConfigProvider } from './ConfigContext';
import { ProductPopout } from './ProductPopout.island';

const format = {
	design: ArticleDesign.Review,
	display: ArticleDisplay.Standard,
	theme: Pillar.Lifestyle,
};

const renderPopout = () =>
	render(
		<ConfigProvider
			value={{
				renderingTarget: 'Web',
				darkModeAvailable: false,
				assetOrigin: '/',
				editionId: 'UK',
			}}
		>
			<ProductPopout
				products={examplePopoutProducts}
				format={format}
				title="Everything we recommend"
				triggerLabel="Everything we recommend"
			/>
		</ConfigProvider>,
	);

const queryTrigger = () =>
	screen.queryByRole('button', { name: 'Everything we recommend' });

describe('ProductPopout', () => {
	it('opens the popout and lists every product', async () => {
		renderPopout();

		await userEvent.click(
			screen.getByRole('button', { name: 'Everything we recommend' }),
		);

		expect(screen.getByRole('dialog')).toBeInTheDocument();
		// The trigger carries the same words, so the heading is found by its role.
		expect(
			screen.getByRole('heading', { name: 'Everything we recommend' }),
		).toBeInTheDocument();
		expect(screen.getAllByText('Read our review')).toHaveLength(
			examplePopoutProducts.length,
		);
	});
});

describe('ProductPopout trigger and the main media', () => {
	let reportMainMedia: (entry: Partial<IntersectionObserverEntry>) => void;
	let mainMedia: HTMLElement;
	const originalIntersectionObserver = window.IntersectionObserver;

	beforeEach(() => {
		mainMedia = document.createElement('div');
		mainMedia.dataset.guName = 'media';
		document.body.append(mainMedia);

		// @ts-expect-error -- minimal stub, jsdom has no IntersectionObserver
		window.IntersectionObserver = class {
			public constructor(callback: IntersectionObserverCallback) {
				reportMainMedia = (entry) => {
					act(() => {
						callback(
							[entry as IntersectionObserverEntry],
							{} as IntersectionObserver,
						);
					});
				};
			}
			public observe() {}
			public disconnect() {}
		};
	});

	afterEach(() => {
		mainMedia.remove();
		window.IntersectionObserver = originalIntersectionObserver;
	});

	/** As reported once the media's bottom edge has gone above the viewport. */
	const scrolledPast = {
		isIntersecting: false,
		boundingClientRect: { bottom: -200 } as DOMRectReadOnly,
	};

	it('hides the trigger until the main media has been measured', () => {
		renderPopout();

		expect(queryTrigger()).not.toBeInTheDocument();
	});

	it('hides the trigger while the main media is on screen', () => {
		renderPopout();
		reportMainMedia({
			isIntersecting: true,
			boundingClientRect: { bottom: 400 } as DOMRectReadOnly,
		});

		expect(queryTrigger()).not.toBeInTheDocument();
	});

	it('shows the trigger once the main media has scrolled above the viewport', () => {
		renderPopout();
		reportMainMedia(scrolledPast);

		expect(queryTrigger()).toBeInTheDocument();
	});

	it('hides the trigger again on scrolling back up to the main media', () => {
		renderPopout();
		reportMainMedia(scrolledPast);
		reportMainMedia({
			isIntersecting: true,
			boundingClientRect: { bottom: 10 } as DOMRectReadOnly,
		});

		expect(queryTrigger()).not.toBeInTheDocument();
	});

	/** Off screen, but not yet reached: the reader hasn't got past it. */
	it('keeps the trigger hidden while the main media is below the viewport', () => {
		renderPopout();
		reportMainMedia({
			isIntersecting: false,
			boundingClientRect: { bottom: 1400 } as DOMRectReadOnly,
		});

		expect(queryTrigger()).not.toBeInTheDocument();
	});
});
