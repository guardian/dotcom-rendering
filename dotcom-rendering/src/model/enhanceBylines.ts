import type { Byline, FEByline } from '../types/byline';
import { enhanceTags } from './enhanceTags';

const parseFragments = (
	fragments: FEByline['fragments'],
): Byline['fragments'] => {
	const parsed: Byline['fragments'] = [];

	for (const feFragment of fragments) {
		if ('text' in feFragment) {
			parsed.push({
				kind: 'FreeText',
				text: feFragment.text,
			});
			continue;
		}
		if ('name' in feFragment) {
			parsed.push({
				kind: 'UntaggedContributor',
				name: feFragment.name,
			});
			continue;
		}
		if ('tag' in feFragment) {
			const enhancedTag = enhanceTags([feFragment.tag]).at(0);
			if (enhancedTag) {
				parsed.push({
					kind: 'TaggedContributor',
					tag: enhancedTag,
				});
			}
			continue;
		}
	}

	return parsed;
};

export const enhanceByline = ({ context, fragments }: FEByline): Byline => ({
	context,
	fragments: parseFragments(fragments),
});
