import { css } from '@emotion/react';
import {
	headlineMedium15,
	space,
	textSans12,
} from '@guardian/source/foundations';
import { Fragment } from 'react';
import { palette } from '../palette';
import type { BylineType } from '../types/byline';

type Props = {
	byline: BylineType;
};

const styles = {
	section: css`
		display: flex;
		padding-bottom: ${space[4]}px;
		border-bottom: 1px solid ${palette('--branding-border')};
		margin-bottom: ${space[4]}px;
	`,
	avatarsContainer: css`
		display: flex;
		padding-right: ${space[2]}px;
	`,
	avatar: css`
		height: ${space[9]}px;
		width: ${space[8]}px;
		flex-shrink: 1;

		img {
			border: 1px solid ${palette('--avatar-border')};
			border-radius: 100%;
			display: block;
			width: 100%;
			width: ${space[9]}px;
			height: 100%;
			object-fit: cover;
			background-color: ${palette('--avatar-background')};
		}
	`,
	freeText: css`
		font-style: italic;
	`,
	context: css`
		${textSans12};
		color: ${palette('--dateline')};
	`,
};

export const StructuredByline = ({ byline }: Props) => {
	const avatars = byline.fragments.flatMap((fragment) => {
		if (fragment.type === 'TaggedContributor') {
			const imageUrl =
				fragment.tag.bylineLargeImageUrl ?? fragment.tag.bylineImageUrl;

			if (typeof imageUrl === 'undefined' || imageUrl == '') {
				return [];
			}
			return [{ imageUrl, name: fragment.tag.title }];
		}
		return [];
	});

	return (
		<section css={styles.section}>
			{avatars.length > 0 && (
				<div css={styles.avatarsContainer}>
					{avatars.map((avatar) => (
						<div key={avatar.name} css={styles.avatar}>
							<img src={avatar.imageUrl} alt={avatar.name} />
						</div>
					))}
				</div>
			)}
			<div>
				<div
					css={css`
						${headlineMedium15}
					`}
				>
					{byline.fragments.map((fragment, index) => (
						// eslint-disable-next-line react/no-array-index-key -- members have no common unique identifier
						<Fragment key={`${index}-${fragment.type}`}>
							{fragment.type === 'FreeText' && (
								<span css={styles.freeText}>
									{fragment.text}
								</span>
							)}
							{fragment.type === 'UntaggedContributor' && (
								<span>{fragment.name}</span>
							)}
							{fragment.type === 'TaggedContributor' && (
								<span>{fragment.tag.title}</span>
							)}
						</Fragment>
					))}
				</div>
				{typeof byline.context === 'string' && (
					<p css={styles.context}>{byline.context}</p>
				)}
			</div>
		</section>
	);
};
