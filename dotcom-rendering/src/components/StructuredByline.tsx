import { css } from '@emotion/react';
import {
	headlineBold14,
	headlineMediumItalic14,
	space,
	textSans12,
} from '@guardian/source/foundations';
import { SvgRoundelDefault } from '@guardian/source/react-components';
import { Fragment } from 'react';
import { palette } from '../palette';
import type { Byline } from '../types/byline';

type Props = {
	byline: Byline;
};

const styles = {
	aside: css`
		display: flex;
		align-items: center;
		padding-bottom: ${space[4]}px;
		border-bottom: 1px solid ${palette('--branding-border')};
		margin-bottom: ${space[4]}px;
	`,
	// Combination of row-reverse and rtl means that the list is arranged
	// left to right as expected, but painted in reverse order, so that
	// the avatars will overlap with the left-most/earliar in list on top.

	// The 7px padding-left is to align the edge of the aside with the edge
	// of the content-box of the avatar, not the edge of the border
	avatarsContainer: css`
		display: flex;
		padding-right: ${space[0]}px;
		flex-direction: row-reverse;
		direction: rtl;
		padding-left: ${space[2] - 1}px;
	`,
	avatar: css`
		display: block;
		height: ${space[10]}px;
		width: ${space[10] - 10}px;

		img,
		svg {
			border: 2px solid ${palette('--avatar-border')};
			border-radius: 100%;
			display: block;
			width: ${space[10]}px;
			height: 100%;
			object-fit: cover;
			background-color: ${palette('--avatar-background')};
		}

		svg circle {
			fill: ${palette('--avatar-fallback-background')};
		}
	`,
	freeText: css`
		${headlineMediumItalic14}
	`,
	context: css`
		${textSans12};
	`,
	nameText: css`
		${headlineBold14}
	`,
	nameLink: css`
		text-decoration: none;
		color: inherit;
		&:hover {
			text-decoration: underline;
		}
	`,
};

type AvatarData = {
	person?: {
		name: string;
		href?: string;
	};
	imageUrl?: string;
};

const Avatar = ({ person, imageUrl }: AvatarData) => {
	const imageOrPlaceholder =
		typeof imageUrl === 'string' && imageUrl !== '' && person ? (
			<img src={imageUrl} alt={person.name} />
		) : (
			<SvgRoundelDefault />
		);

	if (!person) {
		return (
			<div css={styles.avatar} aria-hidden="true">
				{imageOrPlaceholder}
			</div>
		);
	}

	if (typeof person.href === 'string' && person.href !== '') {
		return (
			<a
				href={person.href}
				css={styles.avatar}
				rel="author"
				aria-label={`profile for ${person.name}`}
			>
				{imageOrPlaceholder}
			</a>
		);
	}

	return (
		<div css={styles.avatar} aria-label={`avatar for ${person.name}`}>
			{imageOrPlaceholder}
		</div>
	);
};

const buildAvatarList = (byline: Byline): AvatarData[] =>
	byline.fragments.flatMap((fragment) => {
		if (fragment.kind === 'TaggedContributor') {
			const largestImage =
				fragment.tag.bylineLargeImageUrl ?? fragment.tag.bylineImageUrl;
			return [
				{
					imageUrl:
						typeof largestImage === 'undefined' ||
						largestImage == ''
							? undefined
							: largestImage,
					person: {
						name: fragment.tag.title,
						href: `https://www.theguardian.com/${fragment.tag.id}`,
					},
				},
			];
		}
		if (fragment.kind === 'UntaggedContributor') {
			return [{ person: { name: fragment.name } }];
		}
		return [];
	});

export const StructuredByline = ({ byline }: Props) => {
	const avatars = buildAvatarList(byline);

	return (
		<aside css={styles.aside}>
			{avatars.length > 0 && avatars.length < 3 && (
				<div css={styles.avatarsContainer}>
					{avatars.map((avatar, index) => (
						<Avatar
							key={avatar.person?.name ?? `avatar-${index}`}
							person={avatar.person}
							imageUrl={avatar.imageUrl}
						/>
					))}
				</div>
			)}
			{avatars.length > 2 && (
				<div css={styles.avatarsContainer}>
					<Avatar />
				</div>
			)}
			<div>
				<div>
					{byline.fragments.map((fragment, index) => (
						// eslint-disable-next-line react/no-array-index-key -- members have no common unique identifier
						<Fragment key={`${index}-${fragment.kind}`}>
							{fragment.kind === 'FreeText' && (
								<span css={styles.freeText}>
									{fragment.text}
								</span>
							)}
							{fragment.kind === 'UntaggedContributor' && (
								<span css={styles.nameText}>
									{fragment.name}
								</span>
							)}
							{fragment.kind === 'TaggedContributor' && (
								<a
									css={[styles.nameText, styles.nameLink]}
									rel="author"
									href={`https://www.theguardian.com/${fragment.tag.id}`}
								>
									{fragment.tag.title}
								</a>
							)}
						</Fragment>
					))}
				</div>
				{typeof byline.context === 'string' && (
					<p css={styles.context}>{byline.context}</p>
				)}
			</div>
		</aside>
	);
};
