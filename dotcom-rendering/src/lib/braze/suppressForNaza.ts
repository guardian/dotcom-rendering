import type { TagType } from '../../types/tag';

export const suppressForNaza = (tags: TagType[]): boolean =>
	tags.some((tag) => tag.id === 'film/naza');
