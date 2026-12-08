import type { Inline1Props } from '@guardian/support-dotcom-components/dist/shared/types';

export const inline1SupportMessageProps = {
	variant: {
		name: 'CONTROL',
		uuid: 'fd5d98a0-a015-4df9-bc23-20bda68f35dd',
		message: {
			type: 'Inline1SupportMessage',
			heading:
				'Test <strong>Heading </strong>with <em>different </em><s>formatting</s>',
			body: 'Please subscribe for unlimited access to our award-winning app and support the Guardian’s independent journalism.',
			primaryCta: {
				text: 'Try Feast app',
				baseUrl:
					'https://www.theguardian.com/info/2025/jan/02/feast-the-app-to-avoid-boring-cooking',
			},
			image: {
				mobileUrl:
					'https://i.guim.co.uk/img/media/d5fd46298bb30b3f4779a625df0a1c1054431474/68_428_3058_3819/master/3058.jpg?width=1140&dpr=2&s=none&crop=none',
				tabletUrl:
					'https://i.guim.co.uk/img/media/d5fd46298bb30b3f4779a625df0a1c1054431474/68_428_3058_3819/master/3058.jpg?width=1140&dpr=2&s=none&crop=none',
				desktopUrl:
					'https://i.guim.co.uk/img/media/d5fd46298bb30b3f4779a625df0a1c1054431474/68_428_3058_3819/master/3058.jpg?width=1140&dpr=2&s=none&crop=none',
				altText: 'Feast app download',
			},
			design: {
				style: 'business-as-usual',
				colourTheme: 'support-default',
				colours: {
					basic: {
						background: {
							r: 'F1',
							g: 'F8',
							b: 'FC',
							kind: 'hex' as const,
						},
						bodyText: {
							r: '00',
							g: '00',
							b: '00',
							kind: 'hex' as const,
						},
						headerText: {
							r: '05',
							g: '29',
							b: '62',
							kind: 'hex' as const,
						},
						articleCountText: {
							r: '00',
							g: '00',
							b: '00',
							kind: 'hex' as const,
						},
						logo: {
							r: '00',
							g: '00',
							b: '00',
							kind: 'hex' as const,
						},
					},
					primaryCta: {
						default: {
							text: {
								r: '05',
								g: '29',
								b: '62',
								kind: 'hex' as const,
							},
							background: {
								r: 'FF',
								g: 'E5',
								b: '00',
								kind: 'hex' as const,
							},
						},
					},
				},
			},
		},
		bidScore: 0,
	},
	tracking: {
		abTestName: 'TEST',
		abTestVariant: 'CONTROL',
		campaignCode: 'TEST_CONTROL',
		componentType: 'ACQUISITIONS_INLINE',
		ophanPageId: '',
		platformId: '',
		referrerUrl: '',
	},
	countryCode: 'GB',
} satisfies Inline1Props;

export const inline1PuzzlesMessageProps = {
	variant: {
		name: 'CONTROL',
		uuid: 'fd5d98a0-a015-4df9-bc23-20bda68f35dd',
		message: { type: 'Inline1PuzzlesMessage' },
		bidScore: 0,
	},
	tracking: {
		abTestName: 'TESTPUZZLES',
		abTestVariant: 'CONTROL',
		campaignCode: 'TESTPUZZLES_CONTROL',
		componentType: 'ACQUISITIONS_INLINE',
		ophanPageId: '',
		platformId: '',
		referrerUrl: '',
	},
	countryCode: 'GB',
} satisfies Inline1Props;

export const inline1NewsletterMessageProps = {
	variant: {
		name: 'CONTROL',
		uuid: 'fd5d98a0-a015-4df9-bc23-20bda68f35dd',
		message: {
			type: 'Inline1NewsletterMessage',
			newsletterId: 'saturday-edition',
			frequency: 'Weekly',
			heading:
				'Sign up to the Saturday Edition, our free weekend news roundup',
			body: 'An exclusive look at the week’s best Guardian journalism from the editor-in-chief, Katharine Viner.',
			newsletterName: 'Saturday Edition',
			newsletterListId: 6031,
			imageUrl:
				'https://media.guim.co.uk/efd4be7a85fd7fb5118c712b7087c758bbf45e6b/0_0_1000_1000/500.jpg',
		},
		bidScore: 0,
	},
	tracking: {
		abTestName: 'TESTNEWSLETTER',
		abTestVariant: 'CONTROL',
		campaignCode: 'TESTNEWSLETTER_CONTROL',
		componentType: 'ACQUISITIONS_INLINE',
		ophanPageId: '',
		platformId: '',
		referrerUrl: '',
	},
	countryCode: 'GB',
} satisfies Inline1Props;
