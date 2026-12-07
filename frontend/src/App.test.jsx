import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';
import { fetchMovies, fetchReviews } from './api/api';

vi.mock('./api/api', () => ({
  api: { defaults: { headers: { common: {} } } },
  fetchMovies: vi.fn(),
  fetchReviews: vi.fn()
}));

afterEach(cleanup);

describe('application shell', () => {
  beforeEach(() => {
    localStorage.removeItem('movie-review-theme');
    delete document.documentElement.dataset.theme;
    vi.mocked(fetchMovies).mockResolvedValue([]);
    vi.mocked(fetchReviews).mockResolvedValue([]);
  });

  it('renders the movie browsing page', async () => {
    render(<App />);
    expect(await screen.findByRole('heading', { name: /^movies$/i })).toBeInTheDocument();
  });

  it('shows a useful error when movies cannot be loaded', async () => {
    vi.mocked(fetchMovies).mockRejectedValueOnce(new Error('API unavailable'));
    render(<App />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/could not load movies/i);
  });

  it('lets the user switch themes and remembers the selection', async () => {
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: /switch to dark mode/i }));

    await waitFor(() => {
      expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    });
    expect(localStorage.getItem('movie-review-theme')).toBe('dark');
    expect(screen.getByRole('button', { name: /switch to light mode/i })).toBeInTheDocument();
  });
});
