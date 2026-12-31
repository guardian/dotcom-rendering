import type { Byline, FEByline } from '../types/byline';
import { enhanceTag } from './enhanceTags';

const parseFragments = (
	fragments: FEByline['fragments'],
): Byline['fragments'] =>
	fragments.flatMap((feFragment) => {
		if ('text' in feFragment) {
			return {
				kind: 'FreeText',
				text: feFragment.text,
			};
		} else if ('name' in feFragment) {
			return {
				kind: 'UntaggedContributor',
				name: feFragment.name,
			};
		} else if ('tag' in feFragment) {
			return {
				kind: 'TaggedContributor',
				tag: enhanceTag(feFragment.tag),
			};
		}
		return [];
	});

export const enhanceByline = ({ context, fragments }: FEByline): Byline => ({
	context,
	fragments: parseFragments(fragments),
});
