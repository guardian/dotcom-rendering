import { useAB } from '../lib/useAB';
import { useShouldAdapt } from '../lib/useShouldAdapt';

/**
 * Choose the correct label for the footer, which may indicate
 * that the page was adapted and which editorial test bucket it belongs to.
 *
 * ## Why does this need to be an Island?
 *
 * Deciding on whether to adapt can only be determined client-side.
 */
export const FooterLabel = () => {
	const adapted = useShouldAdapt();
	const editorialTestBucket =
		useAB()?.getParticipations()['fronts-and-curation-editorial-test'];

	const labels = ['dcr'];

	if (adapted) {
		labels.push('adapted');
	}

	if (editorialTestBucket) {
		labels.push(editorialTestBucket);
	}

	return <>({labels.join(', ')})</>;
};
