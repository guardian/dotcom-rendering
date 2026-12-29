/**
 * How do I get a z-index for my new item?
 *
 * Decide a meaningful name for your item and then insert it
 * in the indices array below. The higher up your item visually,
 * then the higher it will be in the z-index stack,
 * 'higher' means _earlier_ in the array.
 *
 * Eg. stickyAdWrapper will be given a higher z-index than bodyArea
 *
 * Once inserted in the array, use getZIndex() to return the css
 *
 * Eg.
 *
 * import { getZIndex } from './getZIndex';
 *
 * const myCss = css`
 *    color: blue;
 *    z-index: ${getZIndex('TheGuardian')};
 * `;
 *
 * As new items are added, all z-indexes are adjusted
 */
const indices = [
	// Modals will go here at the top
	'sign-in-gate',
	'lightbox',
	'youTubeFullscreen',
	'selfHostedFullscreen',

	// Sticky video and button need to be above everything
	'sticky-video-button',
	'sticky-video',
	'banner',
	'dropdown',
	'burger',
	'mastheadVeggieBurgerExpandedMobile',
	'expanded-veggie-menu-wrapper',
	'expanded-veggie-menu',

	//header wrapper needs to be in line with veggie menus to ensure it stands above various banners
	'fullPageInteractiveHeaderWrapper',

	// Mobile sticky appears below banners
	'mobileSticky',

	// Sign-up tray fixed to the bottom of the newsletters page
	'newslettersPageSignUpTray',

	// Headers with sticky ads
	'stickyAdWrapperLabsHeader',
	'stickyAdWrapper',
	'stickyAdWrapperNav',

	// My Account dropdown in masthead - needs to be below stickyAdWrapper
	'mastheadMyAccountDropdown',

	// Edition selector in masthead - needs to be below stickyAdWrapper
	'mastheadEditionDropdown',

	// Edition selector in nav - needs to be below stickyAdWrapper
	'editionDropdown',

	// Used liveblogs, needs to appear over other content
	'stickyYoutubePlayer',

	// Interscroller ads need their own stacking context to force the background image below the ad to stop it capturing mouse events
	'interscrollerAd',

	// The content displayed by the Details component
	'summaryDetails',

	// Liveblog toast
	'toast',

	// Onwards Carousel (Related content etc)
	'onwardsCarousel',

	// Search link should be above The Guardian svg
	'myAccountDropdown',
	'searchHeaderLink',
	'TheGuardian',

	// Banners appearing directly under the nav need to be below
	// the Edition selector and the myAccount dropdown in the nav
	'subNavBanner',

	// Sticky table of contents element
	'tableOfContents',

	// Sticky topic navigation on the newsletters page
	'newslettersPageTopicNav',

	// Body
	'bodyArea',
	'rightColumnArea',

	// Vertical grid rule lines, kept above the main media and furniture
	'immersiveGridOuterRules',

	// Article headline (should be above main media)
	'articleHeadline',
	'immersiveBlackBox',

	// Media overlay
	'mediaOverlay',

	// Self-hosted video
	'video-progress-bar-foreground',
	'video-progress-bar-background',
	'video-controls-container',
	'video-card-link',
	'video-container',

	// The carousel buttons of the highlights container that sits above the header.
	// Needs to be above 'card-link'.
	'highlights-carousel-buttons',

	// Nested links in cards should sit above the main card link
	// See: https://www.sarasoueidan.com/blog/nested-links/
	'card-nested-link',
	'card-link',
	'card-podcast-image',

	// discussion modals and dropdowns
	'discussion',
] as const;

// Implementation code - you don't need to change this to get a new index
export type ZIndex = (typeof indices)[number];

export const getZIndex = (name: ZIndex): number => {
	const index = indices.indexOf(name);
	if (index === -1) return -1; // indexOf returns -1 if there is no match
	return indices.length - index; // reverse the indices: last item gets 1
};
