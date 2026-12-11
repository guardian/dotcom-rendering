import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { NewslettersPageHeader } from './NewslettersPageHeader';

jest.mock('../lib/useAuthStatus', () => ({
	useIsSignedIn: () => false,
}));
describe('NewslettersPageHeader', () => {
	it('renders the title, live count and management link', () => {
		render(
			<NewslettersPageHeader
				newsletterCount={62}
				idUrl="https://profile.theguardian.com"
				mmaUrl="https://manage.theguardian.com"
				canonicalUrl="https://www.theguardian.com/email-newsletters"
			/>,
		);
		expect(
			screen.getByRole('heading', { name: 'Newsletters' }),
		).toBeInTheDocument();
		expect(
			screen.getByText(
				/Choose from 62 available newsletters\. The best Guardian journalism, free to your inbox\./,
			),
		).toBeInTheDocument();
		const link = screen.getByRole('link', {
			name: 'Manage my newsletters',
		});
		expect(link).toHaveAttribute('data-link-name', 'manage-my-newsletters');
		expect(link.getAttribute('href')).toContain('/signin?');
		expect(link.getAttribute('href')).toContain(
			'returnUrl=https%3A%2F%2Fwww.theguardian.com%2Femail-newsletters',
		);
	});
});
