import { describe, expect, it } from 'vitest';
import { sortMovies } from './sortMovies';

describe('movie ordering', () => {
  const movies = [
    { _id: 'older', title: 'Older add', createdAt: '2026-12-06T09:00:00Z', releaseDate: '2026-12-15' },
    { _id: 'newer', title: 'Newer add', createdAt: '2026-12-06T15:00:00Z', releaseDate: '2026-11-15' },
    { _id: 'release', title: 'New release', createdAt: '2026-12-05T15:00:00Z', releaseDate: '2026-12-20' }
  ];

  it('shows the latest-added movie first by default, including same-day additions', () => {
    expect(sortMovies(movies, 'added').map((movie) => movie._id))
      .toEqual(['newer', 'older', 'release']);
  });

  it('can order by newest release date and uses added time to break ties', () => {
    expect(sortMovies(movies, 'release').map((movie) => movie._id))
      .toEqual(['release', 'older', 'newer']);
  });
});
