import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteReview, submitReview, updateReview } from '../api/api';
import { useAuth } from '../context/AuthContext';

const ReviewSection = ({ movieId, reviews, reviewBookingId, onChanged }) => {
  const { isAuthenticated, user } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [editingId, setEditingId] = useState('');
  const [editForm, setEditForm] = useState({ rating: 5, comment: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await submitReview({ movieId, bookingId: reviewBookingId, rating: Number(rating), comment });
      setComment('');
      setRating(5);
      await onChanged();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not submit review.');
    }
  };

  const handleEdit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await updateReview(editingId, { rating: Number(editForm.rating), comment: editForm.comment });
      setEditingId('');
      await onChanged();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not update review.');
    }
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm('Delete this review?')) return;
    setError('');
    try {
      await deleteReview(reviewId);
      await onChanged();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not delete review.');
    }
  };

  return (
    <section className="panel">
      <div className="section-heading">
        <div><p className="eyebrow">From moviegoers</p><h2>Verified reviews</h2></div>
        <span className="muted">{reviews.length} reviews</span>
      </div>
      {error && <p className="notice error" role="alert">{error}</p>}
      {reviews.length ? (
        <div className="review-list">
          {reviews.map((review) => {
            const isOwner = user && review.user?._id === user._id;
            const canModerate = user?.role === 'admin';
            return (
              <article className="review-card" key={review._id}>
                <div className="review-heading">
                  <div>
                    <strong>{review.user?.name || 'Moviegoer'}</strong>
                    {review.user?.reviewerLevel === 'gold' && <span className="badge gold">Gold reviewer</span>}
                    <span className="badge verified">Verified booking</span>
                  </div>
                  <span className="muted">{new Date(review.createdAt).toLocaleDateString()}</span>
                </div>
                {editingId === review._id ? (
                  <form className="form-grid" onSubmit={handleEdit}>
                    <label>
                      Rating
                      <select value={editForm.rating} onChange={(event) => setEditForm({ ...editForm, rating: event.target.value })}>
                        {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} stars</option>)}
                      </select>
                    </label>
                    <label className="full-width">
                      Review
                      <textarea value={editForm.comment} onChange={(event) => setEditForm({ ...editForm, comment: event.target.value })} minLength="5" maxLength="2000" required />
                    </label>
                    <button className="button primary">Save changes</button>
                    <button type="button" className="button secondary" onClick={() => setEditingId('')}>Cancel</button>
                  </form>
                ) : (
                  <>
                    <p className="review-rating">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)} <span>{review.rating}/5</span></p>
                    <p>{review.comment}</p>
                    {(isOwner || canModerate) && (
                      <div className="button-row">
                        {isOwner && <button className="button secondary" onClick={() => {
                          setEditingId(review._id);
                          setEditForm({ rating: review.rating, comment: review.comment });
                        }}>Edit</button>}
                        <button className="button danger" onClick={() => handleDelete(review._id)}>Delete</button>
                      </div>
                    )}
                  </>
                )}
              </article>
            );
          })}
        </div>
      ) : <p className="empty-state">No reviews yet.</p>}

      {isAuthenticated && user.role === 'user' ? (
        reviewBookingId ? (
          <form className="review-form" onSubmit={handleSubmit}>
            <h3>Write a verified review</h3>
            <label>
              Rating
              <select value={rating} onChange={(event) => setRating(event.target.value)}>
                {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} stars</option>)}
              </select>
            </label>
            <label>
              Your review
              <textarea value={comment} onChange={(event) => setComment(event.target.value)} minLength="5" maxLength="2000" required />
            </label>
            <button className="button primary">Submit verified review</button>
          </form>
        ) : (
          <p className="muted">To review this movie, sign in, book a show, and wait until it has ended. You can track eligibility in <Link to="/bookings">My bookings</Link>.</p>
        )
      ) : !isAuthenticated ? (
        <p className="muted"><Link to="/signin">Sign in</Link> and complete a show booking to submit a verified review.</p>
      ) : null}
    </section>
  );
};

export default ReviewSection;
