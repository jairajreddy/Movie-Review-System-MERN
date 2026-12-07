const express = require('express');
const Booking = require('../models/Booking');
const Movie = require('../models/Movie');
const Review = require('../models/Review');
const Show = require('../models/Show');
const User = require('../models/User');
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const refreshCompletedBookings = require('../utils/refreshCompletedBookings');

const router = express.Router();
router.use(auth, requireAdmin);

router.get('/dashboard', async (req, res) => {
  await refreshCompletedBookings();
  const [
    totalUsers,
    totalMovies,
    totalShows,
    totalBookings,
    totalReviews,
    confirmedAmount
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Movie.countDocuments(),
    Show.countDocuments(),
    Booking.countDocuments(),
    Review.countDocuments(),
    Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: null, amount: { $sum: '$totalAmount' } } }
    ])
  ]);

  res.json({
    totalUsers,
    totalMovies,
    totalShows,
    totalBookings,
    totalReviews,
    totalConfirmedBookingAmount: confirmedAmount[0]?.amount || 0
  });
});

router.get('/users', async (req, res) => {
  const users = await User.find().select('name email role createdAt').sort({ createdAt: -1 });
  res.json(users);
});

module.exports = router;
