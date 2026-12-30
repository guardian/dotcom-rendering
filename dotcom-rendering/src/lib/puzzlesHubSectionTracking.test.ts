import { submitComponentEvent } from '../client/ophan/ophan';
import { trackPuzzlesHubSectionViews } from './puzzlesHubSectionTracking';

jest.mock('../client/ophan/ophan', () => ({
	submitComponentEvent: jest.fn().mockResolvedValue(undefined),
}));

const originalObserver = window.IntersectionObserver;
const observe = jest.fn();
const unobserve = jest.fn();
const disconnect = jest.fn();
let intersect: (entries: Partial<IntersectionObserverEntry>[]) => void;
let cleanup: (() => void) | undefined;

beforeEach(() => {
	document.body.innerHTML = `
    <main data-layout="PuzzlesPageLayout">
      <section data-puzzles-section="games">
        <div data-puzzles-section="games:daily"></div>
      </section>
      <div data-puzzles-ad="inline1"></div>
      <section data-puzzles-section="links"></section>
    </main>`;
	window.IntersectionObserver = jest.fn().mockImplementation((callback) => {
		intersect = callback;
		return { observe, unobserve, disconnect };
	});
});

afterEach(() => {
	cleanup?.();
	window.IntersectionObserver = originalObserver;
	document.body.innerHTML = '';
	jest.restoreAllMocks();
	jest.clearAllMocks();
});

it('counts each section once at 10% visibility, with its rendered position regardless of scroll order', () => {
	cleanup = trackPuzzlesHubSectionViews();
	const target = document.querySelectorAll('section')[1]!;
	expect(observe).toHaveBeenCalledTimes(3);
	intersect([{ target, intersectionRatio: 0.09 }]);
	expect(submitComponentEvent).not.toHaveBeenCalled();
	intersect([{ target, intersectionRatio: 0.1 }]);
	intersect([{ target, intersectionRatio: 1 }]);
	expect(unobserve).toHaveBeenCalledWith(target);
	expect(submitComponentEvent).toHaveBeenCalledTimes(1);
	expect(submitComponentEvent).toHaveBeenCalledWith(
		{
			component: {
				componentType: 'CONTAINER',
				id: 'puzzles-hub:links',
				labels: ['container-id:links', 'position:3'],
			},
			action: 'VIEW',
		},
		'Web',
	);
});

it('observes only unseen sections on return and stops after cleanup', () => {
	const hidden = jest.spyOn(document, 'hidden', 'get').mockReturnValue(true);
	cleanup = trackPuzzlesHubSectionViews();
	expect(observe).not.toHaveBeenCalled();
	hidden.mockReturnValue(false);
	document.dispatchEvent(new Event('visibilitychange'));
	expect(observe).toHaveBeenCalledTimes(3);
	const target = document.querySelector('section')!;
	intersect([{ target, intersectionRatio: 1 }]);
	hidden.mockReturnValue(true);
	document.dispatchEvent(new Event('visibilitychange'));
	intersect([
		{ target: document.querySelector('div')!, intersectionRatio: 1 },
	]);
	expect(submitComponentEvent).toHaveBeenCalledTimes(1);
	hidden.mockReturnValue(false);
	observe.mockClear();
	document.dispatchEvent(new Event('visibilitychange'));
	expect(observe).toHaveBeenCalledTimes(2);
	expect(observe).not.toHaveBeenCalledWith(target);
	cleanup?.();
	observe.mockClear();
	document.dispatchEvent(new Event('visibilitychange'));
	expect(observe).not.toHaveBeenCalled();
});

it('ignores sections on other puzzle pages', () => {
	document.querySelector('main')!.dataset.layout = 'PuzzlesArchiveLayout';
	cleanup = trackPuzzlesHubSectionViews();
	expect(window.IntersectionObserver).not.toHaveBeenCalled();
});
