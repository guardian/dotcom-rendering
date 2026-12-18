import type { SerializedStyles } from '@emotion/react';
import { css } from '@emotion/react';
import type {
	ButtonPriority,
	ThemeButton,
} from '@guardian/source/react-components';
import { LinkButton } from '@guardian/source/react-components';
import { SKIMLINK_REL } from '../../lib/affiliateLinksUtils';
import { palette } from '../../palette';
import type { AffiliateProductPrice } from '../../types/content';
import {
	createAccessibleProductLabel,
	createStrikeThroughProductLabel,
	rewriteLabelWithLatestPrice,
} from '../AffiliateProducts/livePriceUtils';
import { useConfig } from '../ConfigContext';
import { heightAutoStyle, wrapButtonTextStyle } from './styles';
import { getPropsForLinkUrl } from './utils';

type ProductLinkButtonProps = {
	label: string;
	url: string;
	latestPrice?: AffiliateProductPrice;
	size?: 'default' | 'small';
	fullwidth?: boolean;
	fullWidthText?: boolean;
	priority?: ButtonPriority;
	minimisePadding?: boolean;
	dataComponent?: string;
	xCustComponentId?: string;
	themeOverrides?: Partial<ThemeButton>;
};

const fullWidthStyle = css`
	width: 100%;
`;

const minimisePaddingStyle = css`
	padding: 0 10px 0 12px;
	& .src-button-space {
		width: 8px;
	}
	> svg {
		margin-left: -2px;
	}
`;

export const theme: Partial<ThemeButton> = {
	backgroundPrimary: palette('--product-button-primary-background'),
	backgroundPrimaryHover: palette(
		'--product-button-primary-background-hover',
	),
	textPrimary: palette('--product-button-primary-text'),
	textTertiary: palette('--product-button-primary-background'),
	borderTertiary: palette('--product-button-primary-background'),
	backgroundTertiaryHover: palette(
		'--product-button-tertiary-background-hover',
	),
};

export const ProductLinkButton = ({
	label,
	url,
	latestPrice,
	size = 'default',
	fullwidth = false,
	minimisePadding = false,
	fullWidthText = false,
	priority = 'primary',
	dataComponent,
	xCustComponentId,
	themeOverrides,
}: ProductLinkButtonProps) => {
	const { disableAffiliateStrikethrough = true } = useConfig();
	const cssOverrides: SerializedStyles[] = [
		heightAutoStyle,
		...(fullwidth ? [fullWidthStyle] : []),
		...(minimisePadding ? [minimisePaddingStyle] : []),
	];

	const labelWithLatestPrice = rewriteLabelWithLatestPrice(
		latestPrice,
		label,
		disableAffiliateStrikethrough,
	);

	return (
		<LinkButton
			{...getPropsForLinkUrl(
				createAccessibleProductLabel(labelWithLatestPrice),
			)}
			href={url}
			rel={SKIMLINK_REL}
			priority={priority}
			theme={{ ...theme, ...themeOverrides }}
			data-component={dataComponent}
			data-ignore="global-link-styling"
			data-link-name={`product link button ${priority}`}
			data-spacefinder-role="inline"
			size={size}
			cssOverrides={cssOverrides}
			data-x-cust-component-id={xCustComponentId}
		>
			<span
				style={fullWidthText ? { width: '100%' } : {}}
				css={[wrapButtonTextStyle]}
			>
				{createStrikeThroughProductLabel(labelWithLatestPrice)}
			</span>
		</LinkButton>
	);
};
