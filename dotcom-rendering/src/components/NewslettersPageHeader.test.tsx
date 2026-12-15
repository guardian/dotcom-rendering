import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { NewslettersPageHeader } from './NewslettersPageHeader';

describe('NewslettersPageHeader', () => {
	it('renders the title and newsletter count', () => {
		render(<NewslettersPageHeader newsletterCount={62} />);

		expect(
			screen.getByRole('heading', { level: 1, name: 'Newsletters' }),
		).toBeInTheDocument();
		expect(
			screen.getByText(
				'Choose from 62 available newsletters. The best Guardian journalism, free to your inbox.',
			),
		).toBeInTheDocument();
	});

	it('links to the newsletter preferences in Manage My Account', () => {
		render(
			<NewslettersPageHeader
				newsletterCount={62}
				mmaUrl="https://manage.theguardian.com"
			/>,
		);

		const link = screen.getByRole('link', {
			name: 'Manage my newsletters',
		});

		expect(link).toHaveAttribute(
			'href',
			'https://manage.theguardian.com/email-prefs',
		);
		expect(link).toHaveAttribute('data-link-name', 'manage-my-newsletters');
	});

	it('does not render the manage link without an mmaUrl', () => {
		render(<NewslettersPageHeader newsletterCount={62} />);

		expect(
			screen.queryByRole('link', { name: 'Manage my newsletters' }),
		).not.toBeInTheDocument();
	});
});
