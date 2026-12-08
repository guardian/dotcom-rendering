import type { BylineType, FEBylineType } from '../types/byline';
import { enhanceTags } from './enhanceTags';

const parseFragments = (
	fragments: FEBylineType['fragments'],
): BylineType['fragments'] => {
	const parsed: BylineType['fragments'] = [];

	for (const feFragment of fragments) {
		if ('text' in feFragment) {
			parsed.push({
				type: 'FreeText',
				text: feFragment.text,
			});
			continue;
		}
		if ('name' in feFragment) {
			parsed.push({
				type: 'UntaggedContributor',
				name: feFragment.name,
			});
			continue;
		}
		if ('tag' in feFragment) {
			const enhancedTag = enhanceTags([feFragment.tag]).at(0);
			if (enhancedTag) {
				parsed.push({
					type: 'TaggedContributor',
					tag: enhancedTag,
				});
			}
			continue;
		}
	}

	return parsed;
};

export const enhanceByline = ({
	context,
	fragments,
}: FEBylineType): BylineType => ({
	context,
	fragments: parseFragments(fragments),
});
