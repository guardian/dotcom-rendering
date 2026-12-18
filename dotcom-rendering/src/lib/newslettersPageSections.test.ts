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

	it('keeps blank-titled groups as untitled sections', () => {
		const sections = getNewslettersPageSections({
			groups: [
				{ title: 'Australian news', newsletters: [newsletter('a')] },
				{ title: ' ', newsletters: [newsletter('b')] },
				{ title: '', newsletters: [newsletter('c')] },
				{ title: 'Global Guardian', newsletters: [newsletter('d')] },
			],
		});

		expect(ids(sections)).toEqual([
			{ title: 'Australian news', newsletters: ['a'] },
			{ title: '', newsletters: ['b'] },
			{ title: '', newsletters: ['c'] },
			{ title: 'Global Guardian', newsletters: ['d'] },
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
			groups: [first],
		});

		expect(first.newsletters).toHaveLength(1);
	});
});
