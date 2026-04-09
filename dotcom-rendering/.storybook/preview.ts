import { setCookie, storage } from '@guardian/libs';
import { resets } from '@guardian/source/foundations';
import { palette as sourcePalette } from '@guardian/source/foundations';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/react-webpack5';
import isChromatic from 'chromatic/isChromatic';
import MockDate from 'mockdate';
import { sb } from 'storybook/test';
import { Lazy } from '../src/components/Lazy';
import { Picture } from '../src/components/Picture';
import { rawFontsCss } from '../src/lib/fonts-css';
import { mockFetch } from '../src/lib/mockRESTCalls';
import { ABTests } from '../src/experiments/lib/ab-tests';
import { setABTests } from '../src/lib/useAB';
import { ConfigContextDecorator } from './decorators/configContextDecorator';
<<<<<<< HEAD
=======
import { sb } from 'storybook/test';
import { definePreview } from '@storybook/react-vite';
>>>>>>> 1dfe0367f7 (Migrate Storybook to Vite, remove webpack config and dependencies)
import {
	globalColourScheme,
	globalColourSchemeDecorator,
} from './toolbar/globalColourScheme';

// Set up module mocking for auth and newsletter subscription hooks
// @ts-ignore -- Storybook wants the file extension, TS does not.
sb.mock(import('../src/lib/identity.ts'), { spy: true });
// @ts-ignore -- Storybook wants the file extension, TS does not.
sb.mock(import('../src/lib/useNewsletterSubscription.ts'), { spy: true });
// @ts-ignore -- Storybook wants the file extension, TS does not.
sb.mock(import('../src/lib/useAuthStatus.ts'), { spy: true });
// @ts-ignore -- Storybook wants the file extension, TS does not.
sb.mock(import('../src/lib/fetchEmail.ts'), { spy: true });
// @ts-ignore -- Storybook wants the file extension, TS does not.
sb.mock(import('../src/lib/useNewsletterSignupForm.ts'), { spy: true });
// @ts-ignore -- Storybook wants the file extension, TS does not.
sb.mock(import('../src/lib/useAB.ts'), { spy: true });
// @ts-ignore -- Storybook wants the file extension, TS does not.
sb.mock(import('../src/lib/useCountryCode.ts'), { spy: true });

// Prevent components being lazy rendered when we're taking Chromatic snapshots
Lazy.disabled = isChromatic();
Picture.disableLazyLoading = isChromatic();

global.fetch = mockFetch;

// Fix the date to prevent false negatives
MockDate.set('Sat Jan 1 2022 12:00:00 GMT+0000 (Greenwich Mean Time)');

setABTests(new ABTests({ isServer: true, serverSideABTests: {} }));

// Add base css for the site
const css = `${rawFontsCss}${resets.resetCSS}`;
const head = document.head;
const style = document.createElement('style');
head.appendChild(style);
style.type = 'text/css';
style.appendChild(document.createTextNode(css));

// Mock certain page properties to ensure client side hydration completes as expected
// in our page/layout stories. These properties were specifically added after we refactored
// how the CMP loads in App.tsx but they are also used in other areas and can be taken
// as an example for a quick way to mock cookies or the window object.
// Could this be better? Sure, we could investigate ways to really, truly server side
// render in Storybook but for now this (and some of the other steps we take around
// hydration) achieve what we need
(window as any).guardian = {
	config: {
		ophan: {
			pageViewId: 'mockPageViewId',
		},
		page: {
			ajaxUrl: 'https://api.nextgen.guardianapps.co.uk',
			idApiUrl: 'https://idapi.theguardian.com',
		},
		tests: {},
		switches: {},
		serverSideABTests: {},
	},
	ophan: {
		// eslint-disable-next-line no-empty-pattern -- just a mock
		record: ({}) => {},
		pageViewId: 'storybook-does-not-have-a-page-view-id',
	},
	modules: {
		sentry: {
			reportError: () => {
				/* a tree falls in the forest */
			},
		},
	},
};

setCookie({ name: 'bwid', value: 'mockBrowserId' });

const guardianViewports = {
	mobile: {
		name: 'mobile',
		styles: {
			width: '320px',
			height: '800px',
		},
	},
	mobileMedium: {
		name: 'mobileMedium',
		styles: {
			width: '375px',
			height: '800px',
		},
	},
	mobileLandscape: {
		name: 'mobileLandscape',
		styles: {
			width: '480px',
			height: '800px',
		},
	},
	phablet: {
		name: 'phablet',
		styles: {
			width: '660px',
			height: '800px',
		},
	},
	tablet: {
		name: 'tablet',
		styles: {
			width: '740px',
			height: '800px',
		},
	},
	desktop: {
		name: 'desktop',
		styles: {
			width: '980px',
			height: '800px',
		},
	},
	leftCol: {
		name: 'leftCol',
		styles: {
			width: '1140px',
			height: '800px',
		},
	},
	wide: {
		name: 'wide',
		styles: {
			width: '1300px',
			height: '800px',
		},
	},
};

export default definePreview({
	args: {
		config: { renderingTarget: 'Web', darkModeAvailable: false },
	},

	globalTypes: {
		globalColourScheme,
	},

	decorators: [
		// @ts-expect-error -- this global decorator takes an option parameter
		ConfigContextDecorator,
		globalColourSchemeDecorator,
		(Story) => {
			storage.local.clear();
			return Story();
		},
	],

	parameters: {
		backgrounds: {
			default: 'transparent',
			options: {
				transparent: { name: 'Transparent', value: 'transparent' },
				grey: { name: 'Grey', value: 'lightgrey' },
				red: { name: 'Red', value: sourcePalette.news[300] },
			},
		},
		viewport: {
			options: guardianViewports,
		},
		layout: 'fullscreen',
	},

	initialGlobals: {
		viewport: {
			value: 'wide',
			isRotated: false,
		},
	},

	addons: [addonDocs(), addonA11y()],
});
