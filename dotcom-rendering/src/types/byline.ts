import type { TagType } from './tag';

type FreeText = {
	type: 'FreeText';
	text: string;
};
type TaggedContributor = {
	type: 'TaggedContributor';
	tag: TagType;
};
type UntaggedContributor = {
	type: 'UntaggedContributor';
	name: string;
};

type BylineFragment = FreeText | TaggedContributor | UntaggedContributor;

export interface BylineType {
	fragments: BylineFragment[];
	context?: string;
}
