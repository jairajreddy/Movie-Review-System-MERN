const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const Show = require('../models/Show');
const User = require('../models/User');
const isReviewEligible = require('../utils/isReviewEligible');

const objectId = () => new mongoose.Types.ObjectId();

test('new accounts default to the user role and never serialize password hashes', () => {
  const user = new User({
    name: 'Moviegoer',
    email: 'moviegoer@example.com',
    passwordHash: 'hashed-password'
  });

  assert.equal(user.role, 'user');
  assert.equal(user.toJSON().passwordHash, undefined);
});

test('reviews require a valid star rating and unique user/movie pair', () => {
  const review = new Review({
    userId: objectId(),
    movieId: objectId(),
    bookingId: objectId(),
    rating: 6,
    comment: 'A review that is long enough.'
  });

  assert.ok(review.validateSync().errors.rating);
  assert.ok(Review.schema.indexes().some(([index, options]) => (
    index.userId === 1 && index.movieId === 1 && options.unique
  )));
});

test('bookings reject fractional and non-positive ticket counts', () => {
  const booking = new Booking({
    bookingId: 'BOOKING-TEST',
    userId: objectId(),
    movieId: objectId(),
    showId: objectId(),
    numberOfTickets: 1.5,
    totalAmount: 20
  });

  assert.ok(booking.validateSync().errors.numberOfTickets);
});

test('shows enforce available seats not exceeding total capacity', () => {
  const show = new Show({
    movieId: objectId(),
    startTime: new Date(Date.now() + 60_000),
    endTime: new Date(Date.now() + 120_000),
    ticketPrice: 10,
    totalSeats: 10,
    availableSeats: 11
  });

  assert.ok(show.validateSync().errors.availableSeats);
});

test('only non-cancelled bookings whose show has ended are review eligible', () => {
  const now = new Date('2026-01-01T12:00:00.000Z');
  assert.equal(isReviewEligible({
    status: 'completed',
    showId: { endTime: new Date('2026-01-01T11:00:00.000Z') }
  }, now), true);
  assert.equal(isReviewEligible({
    status: 'confirmed',
    showId: { endTime: new Date('2026-01-01T13:00:00.000Z') }
  }, now), false);
  assert.equal(isReviewEligible({
    status: 'cancelled',
    showId: { endTime: new Date('2026-01-01T11:00:00.000Z') }
  }, now), false);
});
