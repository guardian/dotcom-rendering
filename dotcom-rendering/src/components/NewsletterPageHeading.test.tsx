import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { NewslettersPageHeading } from './NewsletterPageHeading';

describe('NewslettersPageHeading', () => {
	it('tracks clicks on the "Manage my newsletters" link', () => {
		render(
			<NewslettersPageHeading
				mmaUrl="https://manage.theguardian.com"
				newsletterCount={10}
				editionId="UK"
			/>,
		);

		const link = screen.getByRole('link', {
			name: /Manage my newsletters/,
		});
		expect(link).toHaveAttribute(
			'href',
			'https://manage.theguardian.com/email-prefs',
		);
		expect(link).toHaveAttribute('data-link-name', 'manage-my-newsletters');
	});
});
