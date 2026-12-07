import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import MovieList from '../components/MovieList';
import { fetchReviews } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { formatShowDate } from '../utils/dateLabels';

const Home = () => {
  const { user, isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [reviewsError, setReviewsError] = useState('');

  useEffect(() => {
    fetchReviews()
      .then(setReviews)
      .catch(() => setReviewsError('Genuine reviews are temporarily unavailable.'));
  }, []);

  const featuredReviews = [...reviews]
    .sort((first, second) => second.rating - first.rating || new Date(second.createdAt) - new Date(first.createdAt))
    .slice(0, 3);

  return (
    <div className="page-stack">
      <section className="hero">
        <p className="eyebrow">🎬 Cinema, reviewed by moviegoers</p>
        <h1>Find your next film.<br /><span>Make every review count.</span></h1>
        <p>Discover your next movie and read honest reviews from people who booked and watched it.</p>
        <div className="button-row">
          <a className="button primary" href="#movies">Browse movies</a>
          {isAuthenticated ? (
            <Link className="button secondary" to={user.role === 'admin' ? '/admin' : '/dashboard'}>
              Open dashboard
            </Link>
          ) : <Link className="button secondary" to="/signup">Create an account</Link>}
        </div>
      </section>
      {isAuthenticated && (
        <section className="quick-links" aria-label="Your shortcuts">
          <Link className="quick-link" to="/dashboard"><strong>Dashboard</strong><span>Your account overview</span></Link>
          {user.role === 'user' && <Link className="quick-link" to="/bookings"><strong>My bookings</strong><span>Tickets and review eligibility</span></Link>}
          <Link className="quick-link" to="/reviews"><strong>View reviews</strong><span>Verified audience opinions</span></Link>
          <Link className="quick-link" to="/profile"><strong>Profile</strong><span>Your account details</span></Link>
        </section>
      )}
      <section className="home-reviews" aria-labelledby="home-reviews-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Reviews from real moviegoers</p>
            <h2 id="home-reviews-title">Good movies. Genuine opinions.</h2>
          </div>
          <Link className="text-link" to="/reviews">All reviews</Link>
        </div>
        <p className="home-reviews-intro">Every review here is backed by a completed ticket booking. No unverified ratings.</p>
        {reviewsError ? <p className="notice error" role="status">{reviewsError}</p> : featuredReviews.length ? (
          <div className="home-review-grid">
            {featuredReviews.map((review) => (
              <article className="home-review-card" key={review._id}>
                <p className="review-rating" aria-label={`${review.rating} out of 5 stars`}>
                  {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                </p>
                <p className="home-review-comment">{review.comment}</p>
                <div className="home-review-meta">
                  <span><strong>{review.user?.name || 'Moviegoer'}</strong> · {review.movieId?.title || 'Movie'}</span>
                  <span>{formatShowDate(review.createdAt)}</span>
                </div>
                <span className="badge verified">Verified booking</span>
              </article>
            ))}
          </div>
        ) : <p className="empty-state">No verified reviews have been published yet. Be the first to share your thoughts after a show.</p>}
      </section>
      <div id="movies"><MovieList /></div>
    </div>
  );
};

export default Home;
