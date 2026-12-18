import type { Newsletter } from '../types/content';
import { getNewslettersPageSections } from './newslettersPageSections';

const newsletter = (identityName: string): Newsletter => ({
	listId: 1,
	identityName,
	name: identityName,
	description: '',
	frequency: 'Weekly',
	successDescription: '',
	theme: 'news',
	group: '',
});

const ids = (sections: ReturnType<typeof getNewslettersPageSections>) =>
	sections.map(({ title, newsletters }) => ({
		title,
		newsletters: newsletters.map((n) => n.identityName),
	}));

describe('getNewslettersPageSections', () => {
	it('keeps titled groups in their configured order', () => {
		const sections = getNewslettersPageSections({
			groups: [
				{ title: 'Get started', newsletters: [newsletter('a')] },
				{
					title: 'In depth',
					subtitle: 'Analysis',
					newsletters: [newsletter('b'), newsletter('c')],
				},
			],
		});

		expect(ids(sections)).toEqual([
			{ title: 'Get started', newsletters: ['a'] },
			{ title: 'In depth', newsletters: ['b', 'c'] },
		]);
		expect(sections[1]?.subtitle).toBe('Analysis');
	});

	it('merges blank-titled groups into the section above them', () => {
		const sections = getNewslettersPageSections({
			groups: [
				{ title: 'Australian news', newsletters: [newsletter('a')] },
				{ title: ' ', newsletters: [newsletter('b')] },
				{ title: '', newsletters: [newsletter('c')] },
				{ title: 'Global Guardian', newsletters: [newsletter('d')] },
				{ title: ' ', newsletters: [newsletter('e')] },
			],
		});

		expect(ids(sections)).toEqual([
			{ title: 'Australian news', newsletters: ['a', 'b', 'c'] },
			{ title: 'Global Guardian', newsletters: ['d', 'e'] },
		]);
	});

	it('keeps a leading blank-titled group as an untitled section', () => {
		expect(
			ids(
				getNewslettersPageSections({
					groups: [
						{ title: ' ', newsletters: [newsletter('a')] },
						{ title: 'News', newsletters: [newsletter('b')] },
					],
				}),
			),
		).toEqual([
			{ title: '', newsletters: ['a'] },
			{ title: 'News', newsletters: ['b'] },
		]);
	});

	it('drops sections with no newsletters', () => {
		expect(
			ids(
				getNewslettersPageSections({
					groups: [
						{ title: 'Empty', newsletters: [] },
						{ title: ' ', newsletters: [] },
						{ title: 'News', newsletters: [newsletter('a')] },
					],
				}),
			),
		).toEqual([{ title: 'News', newsletters: ['a'] }]);
	});

	it('does not mutate the input groups', () => {
		const first = { title: 'News', newsletters: [newsletter('a')] };
		getNewslettersPageSections({
			groups: [first, { title: ' ', newsletters: [newsletter('b')] }],
		});

		expect(first.newsletters).toHaveLength(1);
	});
});
