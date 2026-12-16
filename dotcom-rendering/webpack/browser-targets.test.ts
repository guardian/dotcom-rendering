import { getBrowserTargets } from './browser-targets';

describe('Browser targets are as expected', () => {
	test('raw targets from browserslist', () => {
		expect(getBrowserTargets()).toEqual({
			chrome: '98.0.0',
			edge: '131.0.0',
			firefox: '78.0.0',
			ios: '12.2.0',
			opera_mobile: '80.0.0',
			safari: '13.1.0',
		});
	});
});
