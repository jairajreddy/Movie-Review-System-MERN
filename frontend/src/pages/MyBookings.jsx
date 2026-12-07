import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelBooking, fetchMyBookings } from '../api/api';
import { formatShowDate, formatShowTime } from '../utils/dateLabels';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadBookings = useCallback(async () => {
    setError('');
    try {
      setBookings(await fetchMyBookings());
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadBookings(); }, [loadBookings]);

  const handleCancel = async (booking) => {
    if (!window.confirm(`Cancel booking ${booking.bookingId}?`)) return;
    setError('');
    try {
      await cancelBooking(booking._id);
      await loadBookings();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not cancel booking.');
    }
  };

  return (
    <div className="page-stack">
      <section className="page-title">
        <p className="eyebrow">Your tickets</p>
        <h1>My bookings</h1>
        <p className="muted">A review becomes eligible after the booked show ends.</p>
      </section>
      {error && <p className="notice error" role="alert">{error}</p>}
      {loading ? <p>Loading bookings…</p> : bookings.length ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Booking</th><th>Movie and show</th><th>Tickets</th><th>Total</th><th>Status</th><th>Review</th><th>Action</th></tr></thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking._id}>
                  <td><code>{booking.bookingId}</code></td>
                  <td>
                    <strong>{booking.movieId?.title || 'Movie'}</strong>
                    <span className="table-subtext">{booking.showId
                      ? `${formatShowDate(booking.showId.startTime)} · ${formatShowTime(booking.showId.startTime)}`
                      : 'Show details unavailable'}</span>
                  </td>
                  <td>{booking.numberOfTickets}</td>
                  <td>₹{booking.totalAmount}</td>
                  <td><span className={`status ${booking.status}`}>{booking.status}</span></td>
                  <td>{booking.reviewEligible
                    ? <Link to={`/movies/${booking.movieId?._id}`}>Write review</Link>
                    : booking.status === 'cancelled' ? 'Not eligible' : 'After show ends'}</td>
                  <td>{booking.status === 'confirmed' && booking.showId?.startTime > new Date().toISOString() && (
                    <button className="button danger compact" onClick={() => handleCancel(booking)}>Cancel</button>
                  )}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="empty-state">You haven’t booked any shows yet. <Link to="/">Browse movies</Link>.</p>}
    </div>
  );
};

export default MyBookings;
