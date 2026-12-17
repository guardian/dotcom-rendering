import type { PuzzleItem } from '../types/puzzlesPage';

export const isMaxiCrossword = (item: PuzzleItem): boolean =>
	item.type === 'crossword' && item.set === 'maxi';
