import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { NewslettersPageCard } from './NewslettersPageCard';

const newsletter = {
	name: 'Saturday Edition',
	frequency: 'Weekly',
	description: "An exclusive roundup of the week's best Guardian journalism.",
	illustrationSquare:
		'https://media.guim.co.uk/efd4be7a85fd7fb5118c712b7087c758bbf45e6b/0_0_1000_1000/500.jpg',
};

describe('NewslettersPageCard', () => {
	it('renders the frequency, title and description', () => {
		render(<NewslettersPageCard {...newsletter} />);

		expect(screen.getByText('Weekly')).toBeInTheDocument();
		expect(
			screen.getByRole('heading', { level: 3, name: 'Saturday Edition' }),
		).toBeInTheDocument();
		expect(
			screen.getByText(
				"An exclusive roundup of the week's best Guardian journalism.",
			),
		).toBeInTheDocument();
	});

	it('renders a decorative image when an illustration is provided', () => {
		const { container } = render(<NewslettersPageCard {...newsletter} />);

		const image = container.querySelector('img');
		expect(image).toHaveAttribute('alt', '');
		expect(image?.getAttribute('src')).toContain(
			'efd4be7a85fd7fb5118c712b7087c758bbf45e6b',
		);
	});

	it.each([undefined, ''])(
		'renders a fallback instead of an image when illustrationSquare is %p',
		(illustrationSquare) => {
			const { container } = render(
				<NewslettersPageCard
					{...newsletter}
					illustrationSquare={illustrationSquare}
				/>,
			);

			expect(container.querySelector('img')).not.toBeInTheDocument();
		},
	);

	it('renders an unselected "+" button that calls onSelectClick', () => {
		const onSelectClick = jest.fn();
		render(
			<NewslettersPageCard
				{...newsletter}
				onSelectClick={onSelectClick}
			/>,
		);

		const button = screen.getByRole('button', {
			name: 'Sign up to Saturday Edition',
		});
		expect(button).toHaveAttribute('aria-pressed', 'false');

		fireEvent.click(button);

		expect(onSelectClick).toHaveBeenCalledTimes(1);
	});

	it('renders a pressed tick button when the newsletter is selected', () => {
		const onSelectClick = jest.fn();
		render(
			<NewslettersPageCard
				{...newsletter}
				isSelected={true}
				onSelectClick={onSelectClick}
			/>,
		);

		const button = screen.getByRole('button', {
			name: 'Saturday Edition selected',
		});
		expect(button).toHaveAttribute('aria-pressed', 'true');

		fireEvent.click(button);

		expect(onSelectClick).toHaveBeenCalledTimes(1);
	});
});
