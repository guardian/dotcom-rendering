import { exampleContributorTags } from '../../fixtures/manual/tags';
import type { FEBylineType } from '../types/byline';
import { enhanceByline } from './enhanceBylines';

describe('enhanceByline', () => {
	it('maps an FEBylineType to a BylineType', () => {
		const feByline: FEBylineType = {
			fragments: [
				{ tag: exampleContributorTags[0] },
				{ text: ' and also ' },
				{ name: ' Joe Bloggs ' },
			],
			context: 'Reporting from the scene.',
		};

		const byline = enhanceByline(feByline);

		expect(byline).toEqual({
			fragments: [
				{
					type: 'TaggedContributor',
					tag: {
						bylineImageUrl:
							'https://i.guim.co.uk/img/uploads/2025/05/20/Monica_Horridge.jpg?width=300&quality=85&auto=format&fit=max&s=336b53139e2631adf4ee3d6f0ad06a6c',
						bylineLargeImageUrl:
							'https://i.guim.co.uk/img/uploads/2025/05/20/Monica_Horridge,_L.png?width=300&quality=85&auto=format&fit=max&s=903786d8d91b3e7698221103272d707e',
						id: 'profile/monica-horridge',
						title: 'Monica Horridge',
						twitterHandle: undefined,
						type: 'Contributor',
					},
				},
				{
					text: ' and also ',
					type: 'FreeText',
				},
				{
					name: ' Joe Bloggs ',
					type: 'UntaggedContributor',
				},
			],
			context: 'Reporting from the scene.',
		});
	});

	it('excludes unsupported fragments without throwing', () => {
		const feByline = {
			fragments: [
				{ name: 'Joe Bloggs ' },
				{
					midBylineAd: {
						adId: '1224',
						addText: "Eat at Joe's",
					},
				},
			],
			context: 'Reporting from the scene.',
		} as FEBylineType;

		const byline = enhanceByline(feByline);

		expect(byline).toEqual({
			fragments: [
				{
					name: 'Joe Bloggs ',
					type: 'UntaggedContributor',
				},
			],
			context: 'Reporting from the scene.',
		});
	});
});
