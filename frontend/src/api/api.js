import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api'
});

export const fetchMovies = async (filters = {}) =>
  (await api.get('/movies', { params: filters })).data;

export const fetchMovieById = async (id) =>
  (await api.get(`/movies/${id}`)).data;

export const fetchShows = async (movieId) =>
  (await api.get('/shows', { params: movieId ? { movieId } : {} })).data;

export const fetchReviews = async (movieId) =>
  (await api.get('/reviews', { params: movieId ? { movieId } : {} })).data;

export const submitReview = async (review) =>
  (await api.post('/reviews', review)).data;

export const updateReview = async (reviewId, review) =>
  (await api.put(`/reviews/${reviewId}`, review)).data;

export const deleteReview = async (reviewId) =>
  (await api.delete(`/reviews/${reviewId}`)).data;

export const fetchMyBookings = async () =>
  (await api.get('/bookings/mine')).data;

export const createBooking = async (showId, numberOfTickets) =>
  (await api.post('/bookings', { showId, numberOfTickets })).data;

export const cancelBooking = async (bookingId) =>
  (await api.patch(`/bookings/${bookingId}/cancel`)).data;

export const adminApi = {
  getDashboard: async () => (await api.get('/admin/dashboard')).data,
  getUsers: async () => (await api.get('/admin/users')).data,
  getMovies: async () => (await api.get('/movies/admin/all')).data,
  saveMovie: async (movie, id) => (
    await api[id ? 'put' : 'post'](id ? `/movies/${id}` : '/movies', movie)
  ).data,
  deleteMovie: async (id) => (await api.delete(`/movies/${id}`)).data,
  getShows: async () => (await api.get('/shows/admin/all')).data,
  createShow: async (show) => (await api.post('/shows', show)).data,
  updateShow: async (id, show) => (await api.put(`/shows/${id}`, show)).data,
  cancelShow: async (id) => (await api.delete(`/shows/${id}`)).data,
  getBookings: async (filters = {}) => (await api.get('/bookings', { params: filters })).data,
  getReviews: async () => (await api.get('/reviews')).data
};
