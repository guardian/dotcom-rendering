import type { PuzzleProgressIdentity, PuzzleType } from './types';

/** Whether the API identity is complete, for this puzzle type, and dated at UTC midnight. */
export const isIdentityFor = (
	identity: PuzzleProgressIdentity,
	puzzleType: PuzzleType,
): boolean =>
	identity.puzzleId.trim() !== '' &&
	identity.puzzleType === puzzleType &&
	/^\d{4}-\d{2}-\d{2}T00:00:00Z$/.test(identity.publishDate) &&
	Number.isFinite(Date.parse(identity.publishDate)) &&
	new Date(identity.publishDate).toISOString() ===
		identity.publishDate.replace('Z', '.000Z');
