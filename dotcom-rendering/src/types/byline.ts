import type { FETagType, TagType } from './tag';

type FEBylineFragment =
	| { text: string }
	| { tag: FETagType }
	| { name: string };

export type FEByline = {
	fragments: FEBylineFragment[];
	context?: string;
};

type FreeText = {
	kind: 'FreeText';
	text: string;
};
type TaggedContributor = {
	kind: 'TaggedContributor';
	tag: TagType;
};
type UntaggedContributor = {
	kind: 'UntaggedContributor';
	name: string;
};

type BylineFragment = FreeText | TaggedContributor | UntaggedContributor;

export interface Byline {
	fragments: BylineFragment[];
	context?: string;
}
