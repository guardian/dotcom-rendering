import JSON5 from 'json5';

/**
 * Interactive atom `customData` is authored by hand and often isn't strict
 * JSON (single quotes, unquoted keys, trailing commas). Parse it leniently
 * with JSON5 and re-serialise as strict JSON so that both delivery paths
 * (iframe global and inline `data-atom-custom-data` attribute) receive the
 * same value, consumable with `JSON.parse`.
 *
 * `<` is escaped so the output can be safely inlined in a `<script>` tag.
 *
 * Returns `undefined` if the data is missing or cannot be parsed.
 */
export const normaliseAtomCustomData = (
	customData?: string,
): string | undefined => {
	if (customData === undefined || customData.trim() === '') return undefined;

	try {
		return JSON.stringify(JSON5.parse(customData)).replace(/</g, '\\u003c');
	} catch {
		return undefined;
	}
};
