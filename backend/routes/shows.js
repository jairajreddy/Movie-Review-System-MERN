const express = require('express');
const Booking = require('../models/Booking');
const Movie = require('../models/Movie');
const Show = require('../models/Show');
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const ApiError = require('../utils/ApiError');

const router = express.Router();

const makeShowTimes = (startValue, duration) => {
  const startTime = new Date(startValue);
  if (!Number.isFinite(startTime.getTime()) || startTime <= new Date()) {
    throw new ApiError(400, 'Show start time must be in the future');
  }
  return { startTime, endTime: new Date(startTime.getTime() + duration * 60000) };
};

router.get('/', async (req, res) => {
  const filter = { status: 'scheduled', startTime: { $gt: new Date() } };
  if (req.query.movieId) filter.movieId = req.query.movieId;
  const shows = await Show.find(filter).populate('movieId').sort({ startTime: 1 });
  res.json(shows);
});

router.get('/admin/all', auth, requireAdmin, async (req, res) => {
  const shows = await Show.find().populate('movieId').sort({ startTime: -1 });
  res.json(shows);
});

router.post('/', auth, requireAdmin, async (req, res) => {
  const movie = await Movie.findOne({ _id: req.body.movieId, isActive: true });
  if (!movie) throw new ApiError(404, 'Active movie not found');

  const { startTime, endTime } = makeShowTimes(req.body.startTime, movie.duration);
  const totalSeats = Number(req.body.totalSeats);
  const ticketPrice = Number(req.body.ticketPrice);
  if (!Number.isInteger(totalSeats) || totalSeats < 1) {
    throw new ApiError(400, 'Total seats must be a positive whole number');
  }
  if (!Number.isFinite(ticketPrice) || ticketPrice < 0) {
    throw new ApiError(400, 'Ticket price must be zero or greater');
  }

  const show = await Show.create({
    movieId: movie._id,
    startTime,
    endTime,
    ticketPrice,
    totalSeats,
    availableSeats: totalSeats
  });
  res.status(201).json(await show.populate('movieId'));
});

router.put('/:id', auth, requireAdmin, async (req, res) => {
  const show = await Show.findById(req.params.id);
  if (!show) throw new ApiError(404, 'Show not found');
  if (show.startTime <= new Date() || show.status !== 'scheduled') {
    throw new ApiError(409, 'Only upcoming scheduled shows can be changed');
  }
  if (await Booking.exists({ showId: show._id })) {
    throw new ApiError(409, 'Shows with bookings cannot be changed');
  }

  const movieId = req.body.movieId || show.movieId;
  const movie = await Movie.findOne({ _id: movieId, isActive: true });
  if (!movie) throw new ApiError(404, 'Active movie not found');
  const startValue = req.body.startTime || show.startTime;
  const { startTime, endTime } = makeShowTimes(startValue, movie.duration);
  const totalSeats = req.body.totalSeats === undefined ? show.totalSeats : Number(req.body.totalSeats);
  const ticketPrice = req.body.ticketPrice === undefined ? show.ticketPrice : Number(req.body.ticketPrice);
  if (!Number.isInteger(totalSeats) || totalSeats < 1) {
    throw new ApiError(400, 'Total seats must be a positive whole number');
  }
  if (!Number.isFinite(ticketPrice) || ticketPrice < 0) {
    throw new ApiError(400, 'Ticket price must be zero or greater');
  }

  Object.assign(show, {
    movieId: movie._id,
    startTime,
    endTime,
    totalSeats,
    availableSeats: totalSeats,
    ticketPrice
  });
  await show.save();
  res.json(await show.populate('movieId'));
});

router.delete('/:id', auth, requireAdmin, async (req, res) => {
  const show = await Show.findById(req.params.id);
  if (!show) throw new ApiError(404, 'Show not found');
  if (show.startTime <= new Date()) throw new ApiError(409, 'A show cannot be cancelled after it starts');
  show.status = 'cancelled';
  await show.save();
  await Booking.updateMany(
    { showId: show._id, status: 'confirmed' },
    { $set: { status: 'cancelled' } }
  );
  res.json({ message: 'Show cancelled; its confirmed bookings were cancelled', show });
});

module.exports = router;
