import type { CrosswordProps } from '@guardian/react-crossword';
import { act, render, screen, waitFor } from '@testing-library/react';
import { getAuthStatus, subscribeToAuthStateChange } from '../lib/identity';
import { CrosswordComponent } from './CrosswordComponent.island';

jest.mock('../lib/identity', () => ({
	getAuthStatus: jest.fn(),
	subscribeToAuthStateChange: jest.fn(() => () => undefined),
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

const signedIn = (sub: string, token: string) =>
	({
		kind: 'SignedIn',
		accessToken: { accessToken: token },
		idToken: { claims: { sub } },
	}) as Awaited<ReturnType<typeof getAuthStatus>>;

const gameResponse = (gameStatus: string) => ({
	ok: true,
	json: async () => ({
		puzzleId: 'guardian-crossword-quick-123',
		gameStatus,
	}),
});

const refreshAuth = async () => {
	const [refresh] = jest.mocked(subscribeToAuthStateChange).mock.calls[0]!;
	await act(async () => refresh());
};

beforeEach(() => {
	global.fetch = fetchGame;
	window.guardian = {
		config: { page: { ajaxUrl: 'https://ajax.example' } },
	} as typeof window.guardian;
	jest.mocked(getAuthStatus).mockResolvedValue(
		signedIn('reader-a', 'test-token'),
	);
});

afterEach(() => {
	global.fetch = originalFetch;
	jest.clearAllMocks();
});

it('restores only a matching completed game and indicates completion if the solution is unpublished', async () => {
	fetchGame.mockResolvedValue(gameResponse('completed'));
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

it('keeps completion during token renewal and a failed lookup, then applies a successful lookup', async () => {
	fetchGame.mockResolvedValueOnce(gameResponse('completed'));
	render(<CrosswordComponent data={data} restoreCompletion={true} />);
	await screen.findByText('Solved grid');

	jest.mocked(getAuthStatus).mockResolvedValue(
		signedIn('reader-a', 'renewed-token'),
	);
	let finish!: (response: { ok: boolean }) => void;
	fetchGame.mockReturnValueOnce(
		new Promise((resolve) => {
			finish = resolve;
		}),
	);
	await refreshAuth();
	expect(fetchGame).toHaveBeenCalledTimes(2);
	expect(screen.getByText('Solved grid')).toBeTruthy();
	await act(async () => finish({ ok: false }));
	expect(screen.getByText('Solved grid')).toBeTruthy();

	fetchGame.mockResolvedValueOnce(gameResponse('in-progress'));
	await refreshAuth();
	expect(screen.getByText('Local grid')).toBeTruthy();
});

it('clears completion when accounts switch and on sign-out', async () => {
	fetchGame.mockResolvedValueOnce(gameResponse('completed'));
	render(<CrosswordComponent data={data} restoreCompletion={true} />);
	await screen.findByText('Solved grid');

	jest.mocked(getAuthStatus).mockResolvedValue(
		signedIn('reader-b', 'another-token'),
	);
	let finish!: (response: ReturnType<typeof gameResponse>) => void;
	fetchGame.mockReturnValueOnce(
		new Promise((resolve) => {
			finish = resolve;
		}),
	);
	await refreshAuth();
	expect(screen.getByText('Local grid')).toBeTruthy();
	await act(async () => finish(gameResponse('completed')));
	expect(screen.getByText('Solved grid')).toBeTruthy();

	jest.mocked(getAuthStatus).mockResolvedValue({ kind: 'SignedOut' });
	await refreshAuth();
	expect(screen.getByText('Local grid')).toBeTruthy();
	expect(fetchGame).toHaveBeenCalledTimes(2);
});
