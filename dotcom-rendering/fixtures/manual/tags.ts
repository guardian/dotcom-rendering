import type { FETagType } from '../../src/types/tag';

export const exampleContributorTags = [
	{
		properties: {
			id: 'profile/monica-horridge',
			tagType: 'Contributor',
			webTitle: 'Monica Horridge',
			bylineImageUrl:
				'https://i.guim.co.uk/img/uploads/2025/05/20/Monica_Horridge.jpg?width=300&quality=85&auto=format&fit=max&s=336b53139e2631adf4ee3d6f0ad06a6c',
			contributorLargeImagePath:
				'https://i.guim.co.uk/img/uploads/2025/05/20/Monica_Horridge,_L.png?width=300&quality=85&auto=format&fit=max&s=903786d8d91b3e7698221103272d707e',
		},
	},
	{
		properties: {
			id: 'profile/lanre-bakare',
			tagType: 'Contributor',
			webTitle: 'Lanre Bakare',
			bylineImageUrl:
				'https://i.guim.co.uk/img/static/sys-images/Guardian/Pix/contributor/2015/4/9/1428564969498/Lanre-Bakare.jpg?width=300&quality=85&auto=format&fit=max&s=d2d81e96603b807e96fda651ec33828a',
			contributorLargeImagePath:
				'https://i.guim.co.uk/img/uploads/2017/10/06/Lanre-Bakare,-L.png?width=300&quality=85&auto=format&fit=max&s=afa36cd9b80bea5e98f10280aea4d0e4',
		},
	},
] satisfies [FETagType, FETagType, ...FETagType[]];
