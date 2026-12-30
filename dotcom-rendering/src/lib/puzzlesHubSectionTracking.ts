import { submitComponentEvent } from '../client/ophan/ophan';

// Count a view once 10% of the section is visible. On small screens a section
// with several rows of cards can be much taller than the viewport.
const threshold = 0.1;

export const trackPuzzlesHubSectionViews = (): (() => void) | undefined => {
	const hub = document.querySelector('[data-layout="PuzzlesPageLayout"]');
	if (!hub || !('IntersectionObserver' in window)) return;

	// Use one-based DOM order, including nested sections and skipping ad slots.
	const pending = new Map<Element, number>();
	hub.querySelectorAll('[data-puzzles-section]').forEach((section, index) => {
		pending.set(section, index + 1);
	});

	const observer = new IntersectionObserver(
		(entries) => {
			if (document.hidden) return;
			for (const { target, intersectionRatio } of entries) {
				const position = pending.get(target);
				const id = target.getAttribute('data-puzzles-section');
				if (!position || !id || intersectionRatio < threshold) continue;

				pending.delete(target);
				observer.unobserve(target);
				// The same section path is used by the existing puzzles-hub
				// card clicks and puzzles-archive-menu archive clicks.
				void submitComponentEvent(
					{
						component: {
							componentType: 'CONTAINER',
							id: `puzzles-hub:${id}`,
							labels: [
								`container-id:${id}`,
								`position:${position}`,
							],
						},
						action: 'VIEW',
					},
					'Web',
				).catch(() => undefined);
			}
		},
		{ threshold },
	);

	const observeVisiblePage = () => {
		observer.disconnect();
		if (!document.hidden) {
			for (const section of pending.keys()) observer.observe(section);
		}
	};
	observeVisiblePage();
	document.addEventListener('visibilitychange', observeVisiblePage);
	return () => {
		document.removeEventListener('visibilitychange', observeVisiblePage);
		observer.disconnect();
		pending.clear();
	};
};
