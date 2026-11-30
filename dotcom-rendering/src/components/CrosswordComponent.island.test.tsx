import type { CrosswordProps } from '@guardian/react-crossword';
import { render, screen, waitFor } from '@testing-library/react';
import { getAuthStatus } from '../lib/identity';
import { CrosswordComponent } from './CrosswordComponent.island';

jest.mock('../lib/identity', () => ({
	getAuthStatus: jest.fn(),
	subscribeToAuthStateChange: () => () => undefined,
}));
jest.mock('@guardian/react-crossword', () => ({
	Crossword: ({ restoreCompleted }: CrosswordProps) => (
		<span>{restoreCompleted ? 'Solved grid' : 'Local grid'}</span>
	),
}));

const data = {
	id: 'crosswords/quick/123',
	crosswordType: 'quick',
	number: 123,
	date: Date.UTC(2026, 8, 26),
	solutionAvailable: true,
} as CrosswordProps['data'];
const fetchGame = jest.fn();
const originalFetch = global.fetch;

beforeEach(() => {
	global.fetch = fetchGame;
	window.guardian = {
		config: { page: { ajaxUrl: 'https://ajax.example' } },
	} as typeof window.guardian;
	jest.mocked(getAuthStatus).mockResolvedValue({
		kind: 'SignedIn',
		accessToken: { accessToken: 'test-token' },
	} as Awaited<ReturnType<typeof getAuthStatus>>);
});

afterEach(() => {
	global.fetch = originalFetch;
	jest.clearAllMocks();
});

it('restores only a matching completed game and indicates completion if the solution is unpublished', async () => {
	fetchGame.mockResolvedValue({
		ok: true,
		json: async () => ({
			puzzleId: 'guardian-crossword-quick-123',
			gameStatus: 'completed',
		}),
	});
	render(
		<CrosswordComponent
			data={{ ...data, solutionAvailable: false }}
			restoreCompletion={true}
		/>,
	);
	await screen.findByText('Solved grid');
	expect(screen.getByRole('status').textContent).toBe('Completed');
	expect(fetchGame).toHaveBeenCalledWith(
		'https://ajax.example/puzzles-and-games/game/crossword-quick/2026-09-26.json',
		expect.objectContaining({
			headers: { Authorization: 'Bearer test-token' },
			cache: 'no-store',
		}),
	);
});

it('skips the lookup outside v3 and for signed-out readers', async () => {
	jest.mocked(getAuthStatus).mockResolvedValue({ kind: 'SignedOut' });
	const { rerender } = render(<CrosswordComponent data={data} />);
	expect(getAuthStatus).not.toHaveBeenCalled();
	rerender(<CrosswordComponent data={data} restoreCompletion={true} />);
	await waitFor(() => expect(getAuthStatus).toHaveBeenCalled());
	expect(fetchGame).not.toHaveBeenCalled();
	expect(screen.getByText('Local grid')).toBeTruthy();
});
