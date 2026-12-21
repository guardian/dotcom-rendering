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
	it('keeps titled groups in their configured order without subtitles', () => {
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
		expect(sections[1]).not.toHaveProperty('subtitle');
	});

	it('merges blank-titled groups into the section before', () => {
		const sections = getNewslettersPageSections({
			groups: [
				{ title: 'Australian news', newsletters: [newsletter('a')] },
				{ title: ' ', newsletters: [newsletter('b')] },
				{ title: '', newsletters: [newsletter('c')] },
				{ title: 'Global Guardian', newsletters: [newsletter('d')] },
			],
		});

		expect(ids(sections)).toEqual([
			{ title: 'Australian news', newsletters: ['a', 'b', 'c'] },
			{ title: 'Global Guardian', newsletters: ['d'] },
		]);
	});

	it('drops groups with no newsletters', () => {
		const sections = getNewslettersPageSections({
			groups: [
				{ title: 'Empty', newsletters: [] },
				{ title: 'News', newsletters: [newsletter('a')] },
			],
		});

		expect(ids(sections)).toEqual([{ title: 'News', newsletters: ['a'] }]);
	});

	it('gives each section a unique anchor id from its title', () => {
		const sections = getNewslettersPageSections({
			groups: [
				{ title: ' ', newsletters: [newsletter('a')] },
				{ title: 'Data & Technology', newsletters: [newsletter('b')] },
				{ title: 'Café culture', newsletters: [newsletter('c')] },
				{ title: 'Sport', newsletters: [newsletter('d')] },
				{ title: 'Sport', newsletters: [newsletter('e')] },
			],
		});

		expect(sections.map(({ id }) => id)).toEqual([
			'topic-1',
			'topic-data-technology',
			'topic-cafe-culture',
			'topic-sport',
			'topic-sport-2',
		]);
	});
});
