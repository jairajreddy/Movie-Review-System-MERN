import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchMovies } from '../api/api';
import { sortMovies } from '../utils/sortMovies';

const MovieList = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [language, setLanguage] = useState('');
  const [sort, setSort] = useState('added');

  useEffect(() => {
    fetchMovies()
      .then(setMovies)
      .catch(() => setError('Could not load movies. Check that the backend is running.'))
      .finally(() => setLoading(false));
  }, []);

  const genres = useMemo(() => [...new Set(movies.map((movie) => movie.genre))].sort(), [movies]);
  const languages = useMemo(() => [...new Set(movies.map((movie) => movie.language))].sort(), [movies]);
  const visibleMovies = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filteredMovies = movies
      .filter((movie) => !genre || movie.genre === genre)
      .filter((movie) => !language || movie.language === language)
      .filter((movie) => !query || [movie.title, movie.director, ...(movie.cast || [])]
        .some((value) => value?.toLowerCase().includes(query)));
    return sortMovies(filteredMovies, sort);
  }, [movies, search, genre, language, sort]);

  if (loading) return <p>Loading movies…</p>;
  if (error) return <p className="notice error" role="alert">{error}</p>;

  return (
    <section className="section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Explore the collection</p>
          <h2>Movies</h2>
        </div>
        <span className="muted">{visibleMovies.length} titles</span>
      </div>
      <div className="filter-bar">
        <label>
          Search
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Title, director, cast" />
        </label>
        <label>
          Genre
          <select value={genre} onChange={(event) => setGenre(event.target.value)}>
            <option value="">All genres</option>
            {genres.map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label>
          Language
          <select value={language} onChange={(event) => setLanguage(event.target.value)}>
            <option value="">All languages</option>
            {languages.map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label>
          Sort by
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="added">Recently added</option>
            <option value="release">Release date (newest)</option>
            <option value="title">Title A–Z</option>
            <option value="rating">Highest rated</option>
            <option value="rating-asc">Lowest rated</option>
          </select>
        </label>
      </div>
      {visibleMovies.length ? (
        <div className="movie-grid">
          {visibleMovies.map((movie) => (
            <article className="movie-card" key={movie._id}>
              <Link to={`/movies/${movie._id}`} className="poster-link">
                {movie.posterUrl
                  ? <img src={movie.posterUrl} alt={`${movie.title} poster`} className="movie-poster" />
                  : <div className="poster-placeholder">No poster</div>}
              </Link>
              <div className="movie-card-copy">
                <p className="eyebrow">{movie.genre} · {movie.language}</p>
                <h3><Link to={`/movies/${movie._id}`}>{movie.title}</Link></h3>
                <p className="muted">{movie.director} · {movie.duration} min</p>
                <p className="rating-line">
                  <strong>{movie.averageRating ? movie.averageRating.toFixed(1) : '—'}</strong>
                  <span>{movie.totalReviewCount} verified reviews</span>
                </p>
              </div>
            </article>
          ))}
        </div>
      ) : <p className="empty-state">No movies match those filters.</p>}
    </section>
  );
};

export default MovieList;
