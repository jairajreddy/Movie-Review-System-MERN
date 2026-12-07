import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { createBooking } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { formatShowDate, formatShowTime, getLocalDateValue } from '../utils/dateLabels';

const BookingForm = ({ shows, onBooked }) => {
  const { isAuthenticated, user } = useAuth();
  const [selectedDate, setSelectedDate] = useState('');
  const [showId, setShowId] = useState('');
  const [numberOfTickets, setNumberOfTickets] = useState(1);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const selectedShow = shows.find((show) => show._id === showId);
  const dates = useMemo(() => [...new Set(shows.map((show) => getLocalDateValue(show.startTime)))], [shows]);
  const showsForDate = shows.filter((show) => (
    getLocalDateValue(show.startTime) === selectedDate
  ));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);
    try {
      const booking = await createBooking(showId, Number(numberOfTickets));
      setMessage(`Booking confirmed. Your booking ID is ${booking.bookingId}.`);
      setShowId('');
      setNumberOfTickets(1);
      onBooked();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not complete the booking.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="panel" id="book">
      <div className="section-heading">
        <div><p className="eyebrow">Simulated checkout</p><h2>Book tickets</h2></div>
      </div>
      {!isAuthenticated ? (
        <p>Sign in to book a show. <Link to="/signin">Sign in</Link></p>
      ) : user.role === 'admin' ? (
        <p>Administrators manage show schedules from the admin dashboard.</p>
      ) : shows.length === 0 ? (
        <p className="empty-state">There are no upcoming shows for this movie yet.</p>
      ) : (
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="full-width date-step">
            <span className="field-label">1. Choose a date</span>
            <div className="date-choice-list">
              {dates.map((date) => {
                const dateValue = new Date(`${date}T12:00:00`);
                return (
                  <button
                    className={`date-choice${selectedDate === date ? ' selected' : ''}`}
                    type="button"
                    key={date}
                    aria-pressed={selectedDate === date}
                    onClick={() => {
                      setSelectedDate(date);
                      setShowId('');
                    }}
                  >
                    {formatShowDate(dateValue)}
                  </button>
                );
              })}
            </div>
          </div>
          {selectedDate && <div className="full-width date-step">
            <span className="field-label">2. Choose a show time</span>
            <div className="time-choice-list">
              {showsForDate.map((show) => (
                <button
                  className={`time-choice${showId === show._id ? ' selected' : ''}`}
                  type="button"
                  key={show._id}
                  aria-pressed={showId === show._id}
                  onClick={() => setShowId(show._id)}
                >
                  <strong>{formatShowTime(show.startTime)}</strong>
                  <span>{show.availableSeats} seats · ₹{show.ticketPrice}/ticket</span>
                </button>
              ))}
            </div>
          </div>}
          {selectedShow && <p className="schedule-summary full-width">
            Selected: <strong>{formatShowDate(selectedShow.startTime)}</strong> at{' '}
            <strong>{formatShowTime(selectedShow.startTime)}</strong>
          </p>}
          <label>
            Tickets
            <input
              type="number"
              min="1"
              max={selectedShow?.availableSeats || 1}
              value={numberOfTickets}
              onChange={(event) => setNumberOfTickets(event.target.value)}
              required
            />
          </label>
          <div className="total-box">
            Estimated total: ₹{selectedShow ? selectedShow.ticketPrice * Number(numberOfTickets || 0) : 0}
            <small>The server calculates the final amount.</small>
          </div>
          {error && <p className="notice error full-width" role="alert">{error}</p>}
          {message && <p className="notice success full-width" role="status">{message}</p>}
          <button className="button primary full-width" disabled={saving || !showId}>
            {saving ? 'Confirming…' : 'Confirm and book tickets'}
          </button>
        </form>
      )}
    </section>
  );
};

export default BookingForm;
