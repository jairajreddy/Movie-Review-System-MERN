import React from 'react';

const MovieDetails = ({ movie }) => (
  <section className="detail-hero">
    {movie.posterUrl
      ? <img src={movie.posterUrl} alt={`${movie.title} poster`} className="detail-poster" />
      : <div className="detail-poster poster-placeholder">No poster</div>}
    <div>
      <p className="eyebrow">{movie.genre} · {movie.language}</p>
      <h1>{movie.title}</h1>
      <p className="muted">
        {movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : '—'} · {movie.duration} minutes · Directed by {movie.director}
      </p>
      <p>{movie.description}</p>
      {movie.cast?.length > 0 && <p><strong>Cast:</strong> {movie.cast.join(', ')}</p>}
      <div className="rating-summary">
        <strong>{movie.averageRating ? movie.averageRating.toFixed(1) : '—'} / 5</strong>
        <span>{movie.totalReviewCount} verified reviews</span>
      </div>
      <ul className="rating-breakdown">
        {[
          ['5 stars', movie.ratingCounts?.fiveStars],
          ['4 stars', movie.ratingCounts?.fourStars],
          ['3 stars', movie.ratingCounts?.threeStars],
          ['2 stars', movie.ratingCounts?.twoStars],
          ['1 star', movie.ratingCounts?.oneStar]
        ].map(([label, count]) => <li key={label}>{label}: {count || 0}</li>)}
      </ul>
    </div>
  </section>
);

export default MovieDetails;
