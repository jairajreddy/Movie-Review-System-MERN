const crypto = require('node:crypto');
const express = require('express');
const Booking = require('../models/Booking');
const Movie = require('../models/Movie');
const Review = require('../models/Review');
const Show = require('../models/Show');
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const ApiError = require('../utils/ApiError');
const isReviewEligible = require('../utils/isReviewEligible');
const refreshCompletedBookings = require('../utils/refreshCompletedBookings');

const router = express.Router();

router.use(auth);

router.get('/mine', async (req, res) => {
  await refreshCompletedBookings();
  const bookings = await Booking.find({ userId: req.user._id })
    .populate('movieId')
    .populate('showId')
    .sort({ createdAt: -1 });
  const reviewedMovies = await Review.distinct('movieId', {
    userId: req.user._id
  });
  const reviewedIds = new Set(reviewedMovies.map((id) => id.toString()));

  res.json(bookings.map((booking) => {
    const data = booking.toJSON();
    data.reviewEligible = booking.status !== 'cancelled'
      && isReviewEligible(booking)
      && !reviewedIds.has(booking.movieId._id.toString());
    return data;
  }));
});

router.get('/', requireAdmin, async (req, res) => {
  await refreshCompletedBookings();
  const filter = {};
  if (req.query.movieId) filter.movieId = req.query.movieId;
  if (req.query.status) filter.status = req.query.status;
  const bookings = await Booking.find(filter)
    .populate('movieId', 'title')
    .populate('showId')
    .populate('userId', 'name email')
    .sort({ createdAt: -1 });
  res.json(bookings);
});

router.get('/:id', async (req, res) => {
  const filter = req.user.role === 'admin'
    ? { _id: req.params.id }
    : { _id: req.params.id, userId: req.user._id };
  const booking = await Booking.findOne(filter).populate('movieId').populate('showId');
  if (!booking) throw new ApiError(404, 'Booking not found');
  res.json(booking);
});

router.post('/', async (req, res) => {
  const numberOfTickets = Number(req.body.numberOfTickets);
  if (!Number.isInteger(numberOfTickets) || numberOfTickets < 1) {
    throw new ApiError(400, 'Number of tickets must be a positive whole number');
  }

  const requestedShow = await Show.findById(req.body.showId);
  if (!requestedShow) throw new ApiError(404, 'Show not found');
  const movie = await Movie.findOne({ _id: requestedShow.movieId, isActive: true });
  if (!movie) throw new ApiError(409, 'This movie is not available for booking');

  const now = new Date();
  const show = await Show.findOneAndUpdate(
    {
      _id: requestedShow._id,
      status: 'scheduled',
      startTime: { $gt: now },
      availableSeats: { $gte: numberOfTickets }
    },
    { $inc: { availableSeats: -numberOfTickets } },
    { new: true }
  );
  if (!show) throw new ApiError(409, 'Show has started, was cancelled, or has insufficient seats');

  let booking;
  try {
    booking = await Booking.create({
      bookingId: crypto.randomUUID(),
      userId: req.user._id,
      movieId: movie._id,
      showId: show._id,
      numberOfTickets,
      totalAmount: Number((show.ticketPrice * numberOfTickets).toFixed(2))
    });
  } catch (error) {
    try {
      await Show.updateOne({ _id: show._id }, { $inc: { availableSeats: numberOfTickets } });
    } catch (restoreError) {
      console.error('Failed to restore show capacity after booking failure:', restoreError.message);
    }
    throw error;
  }

  res.status(201).json(await booking.populate(['movieId', 'showId']));
});

router.patch('/:id/cancel', async (req, res) => {
  const filter = {
    _id: req.params.id,
    status: 'confirmed'
  };
  if (req.user.role !== 'admin') filter.userId = req.user._id;

  const booking = await Booking.findOne(filter).populate('showId');
  if (!booking) throw new ApiError(404, 'Confirmed booking not found');
  if (booking.showId.startTime <= new Date()) {
    throw new ApiError(409, 'A booking cannot be cancelled after the show starts');
  }

  const cancelled = await Booking.findOneAndUpdate(
    { _id: booking._id, status: 'confirmed' },
    { $set: { status: 'cancelled' } },
    { new: true }
  );
  if (!cancelled) throw new ApiError(409, 'Booking has already changed');

  try {
    await Show.updateOne(
      { _id: booking.showId._id, status: 'scheduled' },
      { $inc: { availableSeats: booking.numberOfTickets } }
    );
  } catch (error) {
    await Booking.updateOne(
      { _id: booking._id, status: 'cancelled' },
      { $set: { status: 'confirmed' } }
    );
    throw error;
  }

  res.json({ message: 'Booking cancelled', booking: cancelled });
});

module.exports = router;
