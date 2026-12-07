const express = require('express');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const auth = require('../middleware/auth');
const ApiError = require('../utils/ApiError');
const isReviewEligible = require('../utils/isReviewEligible');
const updateMovieRatings = require('../utils/updateMovieRatings');

const router = express.Router();

const withReviewerBadges = async (reviews) => {
  const populatedReviews = reviews.filter((review) => review.userId);
  const userIds = [...new Map(
    populatedReviews.map((review) => [review.userId._id.toString(), review.userId._id])
  ).values()];
  const counts = await Review.aggregate([
    { $match: { userId: { $in: userIds } } },
    { $group: { _id: '$userId', count: { $sum: 1 } } }
  ]);
  const countByUser = new Map(counts.map((entry) => [entry._id.toString(), entry.count]));

  return populatedReviews.map((review) => {
    const user = review.userId.toJSON();
    const count = countByUser.get(user._id.toString()) || 0;
    user.reviewerLevel = count > 5 ? 'gold' : 'normal';
    const result = review.toJSON();
    result.user = user;
    delete result.userId;
    return result;
  });
};

router.get('/', async (req, res) => {
  const filter = req.query.movieId ? { movieId: req.query.movieId } : {};
  const reviews = await Review.find(filter)
    .populate('userId', 'name')
    .populate('movieId', 'title')
    .sort({ createdAt: -1 });
  res.json(await withReviewerBadges(reviews));
});

router.post('/', auth, async (req, res) => {
  const movieId = req.body.movieId;
  const rating = Number(req.body.rating);
  const comment = typeof req.body.comment === 'string' ? req.body.comment.trim() : '';
  if (!movieId) throw new ApiError(400, 'Movie is required');
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new ApiError(400, 'Rating must be a whole number from 1 to 5');
  }
  if (comment.length < 5 || comment.length > 2000) {
    throw new ApiError(400, 'Review must be between 5 and 2000 characters');
  }

  const bookingFilter = {
    userId: req.user._id,
    movieId,
    status: { $in: ['confirmed', 'completed'] }
  };
  if (req.body.bookingId) bookingFilter._id = req.body.bookingId;
  const booking = await Booking.findOne(bookingFilter).populate('showId');
  if (!isReviewEligible(booking)) {
    throw new ApiError(403, 'A completed, non-cancelled booking is required to review this movie');
  }

  let review;
  try {
    review = await Review.create({
      userId: req.user._id,
      movieId,
      bookingId: booking._id,
      rating,
      comment
    });
  } catch (error) {
    if (error.code === 11000) throw new ApiError(409, 'You have already reviewed this movie');
    throw error;
  }
  await updateMovieRatings(movieId);
  res.status(201).json(await review.populate('userId', 'name'));
});

router.put('/:id', auth, async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');
  if (review.userId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only edit your own reviews');
  }
  if (req.body.rating !== undefined) review.rating = Number(req.body.rating);
  if (req.body.comment !== undefined) review.comment = req.body.comment;
  await review.save();
  await updateMovieRatings(review.movieId);
  res.json(await review.populate('userId', 'name'));
});

router.delete('/:id', auth, async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');
  if (req.user.role !== 'admin' && review.userId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only delete your own reviews');
  }
  await review.deleteOne();
  await updateMovieRatings(review.movieId);
  res.json({ message: 'Review deleted' });
});

module.exports = router;
