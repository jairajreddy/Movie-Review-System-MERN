import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchReviews } from '../api/api';

const ReviewsPage = () => {
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReviews()
      .then(setReviews)
      .catch((requestError) => setError(requestError.response?.data?.message || 'Could not load reviews.'));
  }, []);

  return (
    <div className="page-stack">
      <section className="page-title"><p className="eyebrow">Audience voices</p><h1>Verified reviews</h1></section>
      {error && <p className="notice error" role="alert">{error}</p>}
      {reviews.length ? <div className="review-list">
        {reviews.map((review) => (
          <article className="review-card" key={review._id}>
            <div className="review-heading">
              <div>
                <strong>{review.user?.name}</strong>
                {review.user?.reviewerLevel === 'gold' && <span className="badge gold">Gold reviewer</span>}
                <span className="badge verified">Verified booking</span>
              </div>
              <span className="muted">{new Date(review.createdAt).toLocaleDateString()}</span>
            </div>
            <p className="muted"><Link to={`/movies/${review.movieId?._id}`}>{review.movieId?.title || 'Movie'}</Link></p>
            <p className="review-rating">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)} <span>{review.rating}/5</span></p>
            <p>{review.comment}</p>
          </article>
        ))}
      </div> : !error && <p className="empty-state">No verified reviews have been published yet.</p>}
    </div>
  );
};

export default ReviewsPage;
