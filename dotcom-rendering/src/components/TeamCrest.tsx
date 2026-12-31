type Props = {
	sport: 'football' | 'cricket';
	teamId: string;
	altText: string;
	width: number;
	className?: string;
};

export const TeamCrest = (props: Props) => {
	const lowRes = getCrestURL(props.sport, props.teamId, props.width, 'low');
	const highRes = getCrestURL(props.sport, props.teamId, props.width, 'high');

	if (lowRes === undefined || highRes === undefined) {
		return null;
	}

	return (
		<img
			srcSet={`${lowRes.href}, ${highRes.href} 2x`}
			src={lowRes.href}
			alt={props.altText}
			className={props.className}
		/>
	);
};

const getCrestURL = (
	sport: 'football' | 'cricket',
	teamId: string,
	width: number,
	resolution: 'low' | 'high',
): URL | undefined => {
	const baseURL = `https://i.guim.co.uk/img/sport/${sport}/crests/${teamId}.png`;
	const params = new URLSearchParams({
		width: width.toString(),
		dpr: String(resolution === 'high' ? 2 : 1),
		s: 'none',
		crop: 'none',
	});

	try {
		return new URL(`${baseURL}?${params.toString()}`);
	} catch (e) {
		return undefined;
	}
};
