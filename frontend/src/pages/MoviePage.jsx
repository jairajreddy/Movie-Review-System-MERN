import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import BookingForm from '../components/BookingForm';
import MovieDetails from '../components/MovieDetails';
import ReviewSection from '../components/ReviewSection';
import { fetchMovieById, fetchMyBookings, fetchReviews, fetchShows } from '../api/api';
import { useAuth } from '../context/AuthContext';

const MoviePage = () => {
  const { id } = useParams();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPage = useCallback(async () => {
    setError('');
    try {
      const [movieData, showData, reviewData, bookingData] = await Promise.all([
        fetchMovieById(id),
        fetchShows(id),
        fetchReviews(id),
        isAuthenticated ? fetchMyBookings() : Promise.resolve([])
      ]);
      setMovie(movieData);
      setShows(showData);
      setReviews(reviewData);
      setBookings(bookingData);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load this movie.');
    } finally {
      setLoading(false);
    }
  }, [id, isAuthenticated]);

  useEffect(() => {
    if (!authLoading) loadPage();
  }, [authLoading, loadPage]);

  if (loading || authLoading) return <p>Loading movie…</p>;
  if (error) return <p className="notice error" role="alert">{error}</p>;
  if (!movie) return <p className="empty-state">Movie not found.</p>;

  const eligibleBooking = bookings.find((booking) => (
    booking.movieId?._id === id && booking.reviewEligible
  ));

  return (
    <div className="page-stack">
      <Link to="/" className="back-link">← All movies</Link>
      <MovieDetails movie={movie} />
      <BookingForm shows={shows} onBooked={loadPage} />
      <ReviewSection
        movieId={id}
        reviews={reviews}
        reviewBookingId={eligibleBooking?._id}
        onChanged={loadPage}
      />
    </div>
  );
};

export default MoviePage;
