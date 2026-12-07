import React, { useCallback, useEffect, useState } from 'react';
import { adminApi, deleteReview } from '../api/api';
import { formatShowDate, formatShowTime, getLocalDateValue } from '../utils/dateLabels';

const blankMovie = {
  title: '', description: '', genre: '', language: '', duration: '',
  releaseDate: '', director: '', cast: '', posterUrl: '', isActive: true
};
const blankShow = { movieId: '', startDate: '', startTime: '', ticketPrice: '', totalSeats: '' };

const localDateTime = (date) => {
  const value = new Date(date);
  return new Date(value.getTime() - value.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const AdminDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [movies, setMovies] = useState([]);
  const [shows, setShows] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [movieForm, setMovieForm] = useState(blankMovie);
  const [showForm, setShowForm] = useState(blankShow);
  const [editingMovieId, setEditingMovieId] = useState('');
  const [editingShowId, setEditingShowId] = useState('');
  const [bookingFilters, setBookingFilters] = useState({ status: '', movieId: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setError('');
    try {
      const [stats, userRows, movieRows, showRows, bookingRows, reviewRows] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getUsers(),
        adminApi.getMovies(),
        adminApi.getShows(),
        adminApi.getBookings(bookingFilters),
        adminApi.getReviews()
      ]);
      setDashboard(stats);
      setUsers(userRows);
      setMovies(movieRows);
      setShows(showRows);
      setBookings(bookingRows);
      setReviews(reviewRows);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load administrator data.');
    } finally {
      setLoading(false);
    }
  }, [bookingFilters]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleMovieSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    const movie = {
      ...movieForm,
      duration: Number(movieForm.duration),
      cast: movieForm.cast.split(',').map((name) => name.trim()).filter(Boolean)
    };
    try {
      await adminApi.saveMovie(movie, editingMovieId);
      setMovieForm(blankMovie);
      setEditingMovieId('');
      setNotice(editingMovieId ? 'Movie updated.' : 'Movie added.');
      await loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not save movie.');
    }
  };

  const editMovie = (movie) => {
    setEditingMovieId(movie._id);
    setMovieForm({
      title: movie.title,
      description: movie.description,
      genre: movie.genre,
      language: movie.language,
      duration: movie.duration,
      releaseDate: movie.releaseDate?.slice(0, 10),
      director: movie.director,
      cast: (movie.cast || []).join(', '),
      posterUrl: movie.posterUrl || '',
      isActive: movie.isActive
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMovieDelete = async (movie) => {
    if (!window.confirm(`Delete or archive "${movie.title}"?`)) return;
    try {
      const result = await adminApi.deleteMovie(movie._id);
      setNotice(result.message);
      await loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not remove movie.');
    }
  };

  const handleShowSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    const startTime = new Date(`${showForm.startDate}T${showForm.startTime}`);
    const show = {
      ...showForm,
      ticketPrice: Number(showForm.ticketPrice),
      totalSeats: Number(showForm.totalSeats),
      startTime: startTime.toISOString()
    };
    try {
      if (editingShowId) await adminApi.updateShow(editingShowId, show);
      else await adminApi.createShow(show);
      setShowForm(blankShow);
      setEditingShowId('');
      setNotice(editingShowId ? 'Show updated.' : 'Show created.');
      await loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not save show.');
    }
  };

  const editShow = (show) => {
    setEditingShowId(show._id);
    setShowForm({
      movieId: show.movieId?._id || '',
      startDate: getLocalDateValue(show.startTime),
      startTime: localDateTime(show.startTime).slice(11, 16),
      ticketPrice: show.ticketPrice,
      totalSeats: show.totalSeats
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelShow = async (show) => {
    if (!window.confirm('Cancel this show and its confirmed bookings?')) return;
    try {
      const result = await adminApi.cancelShow(show._id);
      setNotice(result.message);
      await loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not cancel show.');
    }
  };

  const moderateReview = async (reviewId) => {
    if (!window.confirm('Remove this review?')) return;
    try {
      await deleteReview(reviewId);
      setNotice('Review removed.');
      await loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not remove review.');
    }
  };

  const selectedShowMovie = movies.find((movie) => movie._id === showForm.movieId);
  const selectedStart = showForm.startDate && showForm.startTime
    ? new Date(`${showForm.startDate}T${showForm.startTime}`)
    : null;
  const selectedEnd = selectedStart && selectedShowMovie
    ? new Date(selectedStart.getTime() + selectedShowMovie.duration * 60000)
    : null;
  const now = new Date();
  const earliestTime = getLocalDateValue() === showForm.startDate
    ? `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    : undefined;
  const dateShortcuts = Array.from({ length: 5 }, (_, offset) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + offset);
    return { value: getLocalDateValue(date), label: formatShowDate(date) };
  });

  if (loading) return <p>Loading administrator dashboard…</p>;

  return (
    <div className="page-stack">
      <section className="page-title">
        <p className="eyebrow">Control room</p>
        <h1>Administrator dashboard</h1>
      </section>
      {error && <p className="notice error" role="alert">{error}</p>}
      {notice && <p className="notice success" role="status">{notice}</p>}

      {dashboard && <section className="stats-grid">
        {[
          ['Users', dashboard.totalUsers],
          ['Movies', dashboard.totalMovies],
          ['Shows', dashboard.totalShows],
          ['Bookings', dashboard.totalBookings],
          ['Reviews', dashboard.totalReviews],
          ['Confirmed amount', `₹${dashboard.totalConfirmedBookingAmount}`]
        ].map(([label, value]) => <article className="stat-card" key={label}><span>{label}</span><strong>{value}</strong></article>)}
      </section>}

      <section className="panel" id="movie-management">
        <div className="section-heading"><div><p className="eyebrow">Catalog</p><h2>{editingMovieId ? 'Edit movie' : 'Add a movie'}</h2></div></div>
        <form className="form-grid" onSubmit={handleMovieSubmit}>
          <label>Title<input value={movieForm.title} onChange={(event) => setMovieForm({ ...movieForm, title: event.target.value })} required /></label>
          <label>Genre<input value={movieForm.genre} onChange={(event) => setMovieForm({ ...movieForm, genre: event.target.value })} required /></label>
          <label>Language<input value={movieForm.language} onChange={(event) => setMovieForm({ ...movieForm, language: event.target.value })} required /></label>
          <label>Duration (minutes)<input type="number" min="1" value={movieForm.duration} onChange={(event) => setMovieForm({ ...movieForm, duration: event.target.value })} required /></label>
          <label>Release date<input type="date" value={movieForm.releaseDate} onChange={(event) => setMovieForm({ ...movieForm, releaseDate: event.target.value })} required /></label>
          <label>Director<input value={movieForm.director} onChange={(event) => setMovieForm({ ...movieForm, director: event.target.value })} required /></label>
          <label>Cast (comma separated)<input value={movieForm.cast} onChange={(event) => setMovieForm({ ...movieForm, cast: event.target.value })} /></label>
          <label>Poster URL<input type="url" value={movieForm.posterUrl} onChange={(event) => setMovieForm({ ...movieForm, posterUrl: event.target.value })} /></label>
          <label className="full-width">Description<textarea value={movieForm.description} onChange={(event) => setMovieForm({ ...movieForm, description: event.target.value })} required maxLength="5000" /></label>
          <label className="check-label"><input type="checkbox" checked={movieForm.isActive} onChange={(event) => setMovieForm({ ...movieForm, isActive: event.target.checked })} /> Active and visible</label>
          <div className="button-row full-width">
            <button className="button primary">{editingMovieId ? 'Save movie' : 'Add movie'}</button>
            {editingMovieId && <button type="button" className="button secondary" onClick={() => { setEditingMovieId(''); setMovieForm(blankMovie); }}>Cancel edit</button>}
          </div>
        </form>
        <h3>Movie catalog</h3>
        <div className="table-wrap"><table>
          <thead><tr><th>Title</th><th>Status</th><th>Rating</th><th>Actions</th></tr></thead>
          <tbody>{movies.map((movie) => <tr key={movie._id}>
            <td>{movie.title}<span className="table-subtext">{movie.genre} · {movie.language}</span></td>
            <td>{movie.isActive ? 'Active' : 'Archived'}</td>
            <td>{movie.averageRating.toFixed(1)} ({movie.totalReviewCount})</td>
            <td><div className="button-row"><button className="button secondary compact" onClick={() => editMovie(movie)}>Edit</button><button className="button danger compact" onClick={() => handleMovieDelete(movie)}>Delete / archive</button></div></td>
          </tr>)}</tbody>
        </table></div>
      </section>

      <section className="panel" id="show-management">
        <div className="section-heading"><div><p className="eyebrow">Scheduling</p><h2>{editingShowId ? 'Edit show' : 'Create a show'}</h2></div></div>
        <form className="form-grid" onSubmit={handleShowSubmit}>
          <label>Movie<select value={showForm.movieId} onChange={(event) => setShowForm({ ...showForm, movieId: event.target.value })} required>
            <option value="">Select movie</option>{movies.filter((movie) => movie.isActive).map((movie) => <option key={movie._id} value={movie._id}>{movie.title} ({movie.duration} min)</option>)}
          </select></label>
          <label>
            Show date
            <input
              type="date"
              min={getLocalDateValue()}
              value={showForm.startDate}
              onChange={(event) => setShowForm({ ...showForm, startDate: event.target.value, startTime: '' })}
              required
            />
          </label>
          <div className="full-width date-step">
            <span className="field-label">Quick date</span>
            <div className="date-choice-list">
              {dateShortcuts.map((date) => (
                <button
                  className={`date-choice${showForm.startDate === date.value ? ' selected' : ''}`}
                  type="button"
                  key={date.value}
                  aria-pressed={showForm.startDate === date.value}
                  onClick={() => setShowForm({ ...showForm, startDate: date.value, startTime: '' })}
                >
                  {date.label}
                </button>
              ))}
            </div>
          </div>
          <label>
            Start time
            <input
              type="time"
              min={earliestTime}
              value={showForm.startTime}
              onChange={(event) => setShowForm({ ...showForm, startTime: event.target.value })}
              disabled={!showForm.startDate}
              required
            />
          </label>
          {selectedStart && selectedEnd && Number.isFinite(selectedEnd.getTime()) && (
            <p className="schedule-summary full-width">
              Schedule: <strong>{formatShowDate(selectedStart)}</strong> at{' '}
              <strong>{formatShowTime(selectedStart)}</strong>
              <span> · Ends at {formatShowTime(selectedEnd)}</span>
            </p>
          )}
          <label>Ticket price (₹)<input type="number" min="0" step="0.01" value={showForm.ticketPrice} onChange={(event) => setShowForm({ ...showForm, ticketPrice: event.target.value })} required /></label>
          <label>Total seats<input type="number" min="1" value={showForm.totalSeats} onChange={(event) => setShowForm({ ...showForm, totalSeats: event.target.value })} required /></label>
          <div className="button-row full-width">
            <button className="button primary">{editingShowId ? 'Confirm show changes' : 'Confirm show schedule'}</button>
            {editingShowId && <button type="button" className="button secondary" onClick={() => { setEditingShowId(''); setShowForm(blankShow); }}>Cancel edit</button>}
          </div>
          <p className="small muted full-width">End time is calculated from the movie duration. Shows with bookings cannot be edited.</p>
        </form>
        <div className="table-wrap"><table>
          <thead><tr><th>Movie</th><th>Start / end</th><th>Seats</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{shows.map((show) => <tr key={show._id}>
            <td>{show.movieId?.title}</td>
            <td>{formatShowDate(show.startTime)} · {formatShowTime(show.startTime)}<span className="table-subtext">Ends {formatShowTime(show.endTime)}</span></td>
            <td>{show.availableSeats} / {show.totalSeats}</td><td>₹{show.ticketPrice}</td><td>{show.status}</td>
            <td>{show.status === 'scheduled' && <div className="button-row"><button className="button secondary compact" onClick={() => editShow(show)}>Edit</button><button className="button danger compact" onClick={() => cancelShow(show)}>Cancel</button></div>}</td>
          </tr>)}</tbody>
        </table></div>
      </section>

      <section className="panel" id="booking-management">
        <div className="section-heading"><div><p className="eyebrow">Reservations</p><h2>Bookings</h2></div></div>
        <div className="filter-bar">
          <label>Movie<select value={bookingFilters.movieId} onChange={(event) => setBookingFilters({ ...bookingFilters, movieId: event.target.value })}>
            <option value="">All movies</option>{movies.map((movie) => <option key={movie._id} value={movie._id}>{movie.title}</option>)}
          </select></label>
          <label>Status<select value={bookingFilters.status} onChange={(event) => setBookingFilters({ ...bookingFilters, status: event.target.value })}>
            <option value="">All statuses</option>{['confirmed', 'completed', 'cancelled'].map((status) => <option key={status}>{status}</option>)}
          </select></label>
        </div>
        <div className="table-wrap"><table>
          <thead><tr><th>Booking ID</th><th>User</th><th>Movie / show</th><th>Tickets</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>{bookings.map((booking) => <tr key={booking._id}>
            <td><code>{booking.bookingId}</code></td><td>{booking.userId?.name}<span className="table-subtext">{booking.userId?.email}</span></td>
            <td>{booking.movieId?.title}<span className="table-subtext">{booking.showId && `${formatShowDate(booking.showId.startTime)} · ${formatShowTime(booking.showId.startTime)}`}</span></td>
            <td>{booking.numberOfTickets}</td><td>₹{booking.totalAmount}</td><td>{booking.status}</td>
          </tr>)}</tbody>
        </table></div>
      </section>

      <section className="panel" id="review-moderation">
        <div className="section-heading"><div><p className="eyebrow">Community</p><h2>Review moderation</h2></div></div>
        {reviews.map((review) => <article className="review-card" key={review._id}>
          <div className="review-heading"><strong>{review.user?.name} · {review.movieId?.title}</strong><span>{review.rating}/5</span></div>
          <p>{review.comment}</p>
          <button className="button danger compact" onClick={() => moderateReview(review._id)}>Remove review</button>
        </article>)}
        {!reviews.length && <p className="empty-state">No reviews to moderate.</p>}
      </section>

      <section className="panel" id="user-management">
        <div className="section-heading"><div><p className="eyebrow">Accounts</p><h2>Registered users</h2></div></div>
        <div className="table-wrap"><table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
          <tbody>{users.map((user) => <tr key={user._id}><td>{user.name}</td><td>{user.email}</td><td>{user.role}</td><td>{new Date(user.createdAt).toLocaleDateString()}</td></tr>)}</tbody>
        </table></div>
      </section>
    </div>
  );
};

export default AdminDashboard;
