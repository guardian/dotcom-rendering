import sanitise from 'sanitize-html';

export const sanitiseRrcp = (copy: string): { __html: string } => ({
	__html: sanitise(copy, {
		allowedTags: ['strong', 'em', 's', 'a'],
		allowedAttributes: { a: ['href'] },
		allowedSchemes: ['https'],
		// Scheme checks alone also allow relative URLs.
		transformTags: {
			a: (tagName, attribs) => ({
				tagName,
				attribs: /^https:\/\//i.test(attribs.href ?? '') ? attribs : {},
			}),
		},
	}),
});
