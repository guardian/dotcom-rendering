import type { FETagType, TagType } from './tag';

type FEBylineFragment =
	| { text: string }
	| { tag: FETagType }
	| { name: string };

export type FEBylineType = {
	fragments: FEBylineFragment[];
	context?: string;
};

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
