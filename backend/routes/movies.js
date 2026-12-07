const express = require('express');
const Movie = require('../models/Movie');
const Show = require('../models/Show');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const ApiError = require('../utils/ApiError');

const router = express.Router();
const editableFields = [
  'title', 'description', 'genre', 'language', 'duration', 'releaseDate',
  'director', 'cast', 'posterUrl', 'isActive'
];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/', async (req, res) => {
  const filter = { isActive: true };
  if (req.query.genre) filter.genre = req.query.genre;
  if (req.query.language) filter.language = req.query.language;
  if (req.query.search) {
    const search = new RegExp(escapeRegex(String(req.query.search).trim()), 'i');
    filter.$or = [{ title: search }, { director: search }, { cast: search }];
  }

  const sortOptions = {
    rating: { averageRating: -1 },
    'rating-asc': { averageRating: 1 },
    title: { title: 1 },
    newest: { releaseDate: -1 }
  };
  const sort = sortOptions[req.query.sort] || { title: 1 };
  res.json(await Movie.find(filter).sort(sort));
});

router.get('/admin/all', auth, requireAdmin, async (req, res) => {
  res.json(await Movie.find().sort({ createdAt: -1 }));
});

router.get('/:id', async (req, res) => {
  const movie = await Movie.findOne({ _id: req.params.id, isActive: true });
  if (!movie) throw new ApiError(404, 'Movie not found');
  res.json(movie);
});

router.post('/', auth, requireAdmin, async (req, res) => {
  const movie = await Movie.create(req.body);
  res.status(201).json(movie);
});

router.put('/:id', auth, requireAdmin, async (req, res) => {
  const update = {};
  for (const field of editableFields) {
    if (req.body[field] !== undefined) update[field] = req.body[field];
  }
  const movie = await Movie.findByIdAndUpdate(
    req.params.id,
    { $set: update },
    { new: true, runValidators: true }
  );
  if (!movie) throw new ApiError(404, 'Movie not found');
  res.json(movie);
});

router.delete('/:id', auth, requireAdmin, async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) throw new ApiError(404, 'Movie not found');

  const [bookings, reviews, shows] = await Promise.all([
    Booking.exists({ movieId: movie._id }),
    Review.exists({ movieId: movie._id }),
    Show.exists({ movieId: movie._id })
  ]);
  if (bookings || reviews || shows) {
    movie.isActive = false;
    await movie.save();
    return res.json({ message: 'Movie archived to preserve its history', movie });
  }

  await movie.deleteOne();
  res.json({ message: 'Movie deleted' });
});

module.exports = router;
