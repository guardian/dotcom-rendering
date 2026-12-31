import { normaliseAtomCustomData } from './normaliseAtomCustomData';

describe('normaliseAtomCustomData', () => {
	it('passes strict JSON through unchanged', () => {
		expect(normaliseAtomCustomData('{"text":"hello","distance":1}')).toBe(
			'{"text":"hello","distance":1}',
		);
	});

	it('converts non-strict JSON to strict JSON', () => {
		const loose = `{
			'text': 'hello',
			distance: 0.1,
		}`;
		expect(normaliseAtomCustomData(loose)).toBe(
			'{"text":"hello","distance":0.1}',
		);
	});

	it('escapes < so the output cannot close a script tag', () => {
		const result = normaliseAtomCustomData(`{ html: '</script><b>' }`);
		expect(result).not.toContain('<');
		expect(JSON.parse(result ?? '')).toEqual({ html: '</script><b>' });
	});

	it('returns undefined for missing or empty data', () => {
		expect(normaliseAtomCustomData(undefined)).toBeUndefined();
		expect(normaliseAtomCustomData('   ')).toBeUndefined();
	});

	it('returns undefined for unparseable data rather than executing it', () => {
		expect(normaliseAtomCustomData('alert(1)')).toBeUndefined();
		expect(normaliseAtomCustomData('{ broken: ')).toBeUndefined();
	});
});
