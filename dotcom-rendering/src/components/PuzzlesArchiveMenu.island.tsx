import { css } from '@emotion/react';
import {
	from,
	palette,
	space,
	textSans15,
	textSansBold17,
} from '@guardian/source/foundations';
import { useEffect, useRef } from 'react';
import {
	getPuzzleGroupPalette,
	type PuzzleGroupKey,
} from '../lib/puzzleGroupPalette';
import type { PuzzleItem } from '../types/puzzlesPage';

type Props = {
	archives: PuzzleItem[];
	/** The puzzle group whose colours the pill takes. Neutral when omitted. */
	group?: PuzzleGroupKey;
	label?: string;
	ophanComponentName?: string;
};

const getArchiveUrl = (item: PuzzleItem): string | undefined => {
	const slug = item.slug;
	if (
		item.variant === 'archive-page' &&
		slug !== undefined &&
		slug.length > 0
	) {
		return `/puzzles-and-games/${slug}/archive`;
	}
	const url = item.url;
	if (
		url !== undefined &&
		(url.startsWith('/puzzles-and-games') ||
			url.startsWith('/crosswords/series/') ||
			/^https?:\/\//.test(url))
	) {
		return url;
	}
	return undefined;
};

const wrapperStyles = css`
	position: relative;
	display: block;
	width: 365px;
	max-width: 100%;
	margin-top: 20px;

	${from.tablet} {
		margin-top: 28px;
	}

	${from.desktop} {
		margin-top: 40px;
	}
`;

const summaryStyles = (pillBackground: string, pillColour: string) => css`
	position: relative;
	display: flex;
	box-sizing: border-box;
	width: 100%;
	height: 44px;
	align-items: center;
	justify-content: space-between;
	gap: ${space[2]}px;
	padding: 10px 22px 10px 20px;
	border: 0;
	border-radius: 40px;
	background: var(--puzzles-card-background, ${pillBackground});
	color: var(--puzzles-card-headline-colour, ${pillColour});
	cursor: pointer;
	list-style: none;
	${textSansBold17};

	::-webkit-details-marker {
		display: none;
	}

	:focus-visible {
		outline: 3px solid ${palette.brand[500]};
		outline-offset: 2px;
	}
`;

const labelStyles = css`
	display: flex;
	min-width: 0;
	align-items: center;
	gap: ${space[2]}px;
`;

const iconStyles = css`
	display: block;
	flex-shrink: 0;
`;

const arrowStyles = css`
	display: block;
	flex-shrink: 0;
	transform-origin: center;

	details[open] & {
		transform: rotate(180deg);
	}
`;

const menuStyles = css`
	position: absolute;
	z-index: 20;
	top: calc(100% + ${space[1]}px);
	right: 0;
	left: 0;
	margin: 0;
	padding: 0;
	border: 1px solid var(--puzzles-border-colour, ${palette.neutral[86]});
	background: var(--puzzles-card-background, ${palette.neutral[100]});
	list-style: none;

	/* Opens upwards when there is not enough room below (see placeMenu). */
	&[data-placement='top'] {
		top: auto;
		bottom: calc(100% + ${space[1]}px);
	}
`;

const linkStyles = css`
	display: flex;
	box-sizing: border-box;
	min-height: 45px;
	align-items: flex-start;
	padding: ${space[3]}px ${space[4]}px;
	border-bottom: 1px solid
		var(--puzzles-border-colour, ${palette.neutral[86]});
	color: var(--puzzles-headline-colour, ${palette.neutral[0]});
	text-decoration: none;
	${textSans15};
	line-height: 1.3;

	:hover,
	:focus-visible {
		background: ${palette.neutral[93]};
		text-decoration: underline;
	}

	li:last-child & {
		border-bottom: 0;
	}
`;

export const PuzzlesArchiveMenu = ({
	archives,
	group,
	label = 'Puzzle archives',
	ophanComponentName = 'puzzles-archive-menu',
}: Props) => {
	const { pill, primary } = group
		? getPuzzleGroupPalette(group)
		: { pill: palette.neutral[93], primary: palette.neutral[7] };
	const detailsRef = useRef<HTMLDetailsElement>(null);
	const summaryRef = useRef<HTMLElement>(null);
	const menuRef = useRef<HTMLUListElement>(null);

	useEffect(() => {
		const close = (event: Event) => {
			const details = detailsRef.current;
			if (details?.open !== true) {
				return;
			}
			if (event instanceof KeyboardEvent) {
				if (event.key !== 'Escape') return;
			} else if (event.composedPath().includes(details)) {
				return;
			}
			details.open = false;
			if (event instanceof KeyboardEvent) summaryRef.current?.focus();
		};
		document.addEventListener('pointerdown', close, true);
		document.addEventListener('mousedown', close, true);
		document.addEventListener('click', close, true);
		document.addEventListener('keydown', close);
		return () => {
			document.removeEventListener('pointerdown', close, true);
			document.removeEventListener('mousedown', close, true);
			document.removeEventListener('click', close, true);
			document.removeEventListener('keydown', close);
		};
	}, []);

	const validArchives = archives.flatMap((archive) => {
		const url = getArchiveUrl(archive);
		return url !== undefined ? [{ archive, url }] : [];
	});
	if (validArchives.length === 0) {
		return null;
	}

	/**
	 * Opens the menu upwards when it does not fit below the label and there
	 * is more room above it.
	 */
	const placeMenu = () => {
		const menu = menuRef.current;
		const summary = summaryRef.current;
		if (!menu || !summary || detailsRef.current?.open !== true) return;
		const { top, bottom } = summary.getBoundingClientRect();
		const spaceBelow = window.innerHeight - bottom - space[1];
		const spaceAbove = top - space[1];
		menu.dataset.placement =
			menu.offsetHeight > spaceBelow && spaceAbove > spaceBelow
				? 'top'
				: 'bottom';
	};

	return (
		<details css={wrapperStyles} onToggle={placeMenu} ref={detailsRef}>
			<summary css={summaryStyles(pill, primary)} ref={summaryRef}>
				<span css={labelStyles}>
					<svg
						width="24"
						height="24"
						viewBox="0 0 24 24"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
						aria-hidden="true"
						focusable="false"
						css={iconStyles}
					>
						<path
							d="M4.72852 6.5459H8.36523V3H15.6377V6.5459H19.2744V3H20.5986L22.002 4.42188V20.5879L20.5986 21.9775L3.4043 22L2.00195 20.5879V4.42188L3.4043 3H4.72852V6.5459ZM3.82227 20.1826H20.1855V9.27344H3.82227V20.1826ZM7.45898 5.63574H5.6416V2H7.45898V5.63574ZM18.3652 5.63574H16.5479V2H18.3652V5.63574Z"
							fill="currentColor"
						/>
						<rect
							x="6"
							y="11.1445"
							width="2.57143"
							height="2.57143"
							fill="currentColor"
						/>
						<rect
							x="10.7109"
							y="11.1445"
							width="2.57143"
							height="2.57143"
							fill="currentColor"
						/>
						<rect
							x="15.4316"
							y="11.1445"
							width="2.57143"
							height="2.57143"
							fill="currentColor"
						/>
						<rect
							x="6"
							y="15.4258"
							width="2.57143"
							height="2.57143"
							fill="currentColor"
						/>
						<rect
							x="10.7109"
							y="15.4258"
							width="2.57143"
							height="2.57143"
							fill="currentColor"
						/>
						<rect
							x="15.4316"
							y="15.4258"
							width="2.57143"
							height="2.57143"
							fill="currentColor"
						/>
					</svg>
					{label}
				</span>
				<svg
					width="14"
					height="9"
					viewBox="0 0 14 9"
					fill="none"
					xmlns="http://www.w3.org/2000/svg"
					aria-hidden="true"
					focusable="false"
					css={arrowStyles}
				>
					<path
						fillRule="evenodd"
						clipRule="evenodd"
						d="M5.02169e-05 1.17214L6.30027 8.22754H7.50246L13.8027 1.17214L12.6606 0L6.90131 4.93653L1.14213 0L5.02169e-05 1.17214Z"
						fill="currentColor"
					/>
				</svg>
			</summary>
			<ul
				aria-label={label}
				css={menuStyles}
				ref={menuRef}
				data-component={ophanComponentName}
			>
				{validArchives.map(({ archive, url }, index) => (
					<li key={archive.id}>
						<a
							css={linkStyles}
							href={url}
							data-link-name={`archive | select | item-${archive.id} | position-@${index + 1}`}
							{...(/^https?:\/\//.test(url)
								? {
										rel: 'noopener noreferrer',
										target: '_blank',
									}
								: {})}
						>
							{archive.title}
						</a>
					</li>
				))}
			</ul>
		</details>
	);
};
