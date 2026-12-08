import type { FETagType, TagType } from './tag';

export type FEBylineType = {
	fragments: Array<
		| {
				text: string;
		  }
		| {
				tag: FETagType;
		  }
		| {
				name: string;
		  }
	>;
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
