import { css } from '@emotion/react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import lzstring from 'lz-string';
import {
	ArticleDesign,
	ArticleDisplay,
	type ArticleFormat,
	Pillar,
} from '../../../lib/articleFormat';
import { FormatBoundary } from '../../FormatBoundary';
import Puzzles from './Puzzles';
import { tracking } from './utils/storybook';

const props = {
	variant: {
		name: 'Inline1PuzzlesMessage',
		uuid: 'fd5d98a0-a015-4df9-bc23-20bda68f35dd',
		message: {
			type: 'Inline1PuzzlesMessage' as const,
		},
	},
	tracking,
};

const Wrapper = ({
	children,
	format,
}: {
	children: React.ReactNode;
	format: ArticleFormat;
}) => {
	return (
		<FormatBoundary format={format}>
			<div
				css={css`
					max-width: 700px;
					margin: 3em auto;
				`}
			>
				{children}
			</div>
		</FormatBoundary>
	);
};

type WithJsonProps<T> = T & { json?: string };
type Props = WithJsonProps<React.ComponentProps<typeof Puzzles>>;
const meta: Meta<Props> = {
	component: Puzzles,
	title: 'Components/marketing/inline1/Puzzles',
	args: props,
};

export default meta;

type Story = StoryObj<Props>;

export const Default: Story = {
	name: 'Basic Puzzles',
	render: ({ json, ...args }) => {
		const format = {
			design: ArticleDesign.Standard,
			display: ArticleDisplay.Standard,
			theme: Pillar.News,
		};
		const jsonProps = json
			? JSON.parse(lzstring.decompressFromEncodedURIComponent(json))
			: {};
		return (
			<Wrapper format={format}>
				<Puzzles {...args} {...jsonProps} />
			</Wrapper>
		);
	},
};

export const OnOpinionOrAnalysis: Story = {
	name: 'Basic Puzzles White Background',
	render: ({ json, ...args }) => {
		const format = {
			design: ArticleDesign.Analysis,
			display: ArticleDisplay.Standard,
			theme: Pillar.News,
		};
		const jsonProps = json
			? JSON.parse(lzstring.decompressFromEncodedURIComponent(json))
			: {};
		return (
			<Wrapper format={format}>
				<Puzzles {...args} {...jsonProps} />
			</Wrapper>
		);
	},
};
