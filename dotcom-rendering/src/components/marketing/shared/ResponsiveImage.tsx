/**
 * @file
 * This file was migrated from:
 * https://github.com/guardian/support-dotcom-components/blob/0a2439b701586a7a2cc60dce10b4d96cf7a828db/packages/modules/src/modules/shared/ResponsiveImage.tsx
 */
import type { SerializedStyles } from '@emotion/react';
import type { ReactElement } from 'react';
import type { BannerId } from '../banners/common/types';
import type { ReactComponent } from '../lib/ReactComponent';

export type ImageAttrs = {
	url: string;
	media: string;
	alt?: string;
};

type ResponsiveImageProps = {
	images: ImageAttrs[];
	baseImage: ImageAttrs;
	bannerId?: BannerId;
	cssOverrides?: SerializedStyles | SerializedStyles[];
};

function createSource(image: ImageAttrs, index: number): ReactElement {
	return <source media={image.media} srcSet={image.url} key={index} />;
}

export const ResponsiveImage: ReactComponent<ResponsiveImageProps> = ({
	images,
	baseImage,
	bannerId,
	cssOverrides,
}: ResponsiveImageProps) => {
	return (
		<picture id={bannerId} css={cssOverrides}>
			{images.map(createSource)}
			<img src={baseImage.url} alt={baseImage.alt} />
		</picture>
	);
};
