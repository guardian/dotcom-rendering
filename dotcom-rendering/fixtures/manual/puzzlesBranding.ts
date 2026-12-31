import type { Branding } from '../../src/types/branding';

export const puzzlesBranding: Branding = {
	brandingType: { name: 'sponsored' },
	sponsorName: 'Example sponsor',
	logo: {
		src: 'https://uploads.guim.co.uk/2026/10/21/lego.png',
		link: 'https://example.com',
		label: 'Supported by',
		dimensions: { width: 50, height: 50 },
	},
	aboutThisLink:
		'https://www.theguardian.com/info/2016/jan/25/content-funding',
};
