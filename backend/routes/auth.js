const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Review = require('../models/Review');
const auth = require('../middleware/auth');
const ApiError = require('../utils/ApiError');
const createToken = require('../utils/createToken');

const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/register', async (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!name || name.length > 100) throw new ApiError(400, 'Enter a name up to 100 characters');
  if (!emailPattern.test(email)) throw new ApiError(400, 'Enter a valid email address');
  if (password.length < 8) throw new ApiError(400, 'Password must be at least 8 characters');
  if (req.body.confirmPassword !== undefined && password !== req.body.confirmPassword) {
    throw new ApiError(400, 'Passwords do not match');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  let user;
  try {
    user = await User.create({ name, email, passwordHash, role: 'user' });
  } catch (error) {
    if (error.code === 11000) throw new ApiError(409, 'An account with this email already exists');
    throw error;
  }

  res.status(201).json({ token: createToken(user), user: user.toJSON() });
});

router.post('/login', async (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const user = await User.findOne({ email }).select('+passwordHash +password');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.passwordHash && user.password) {
    user.passwordHash = user.password;
    user.password = undefined;
    await user.save();
  }

  res.json({ token: createToken(user), user: user.toJSON() });
});

const profileHandler = async (req, res) => {
  const profile = req.user.toJSON();
  profile.reviewCount = await Review.countDocuments({ userId: req.user._id });
  profile.reviewerLevel = profile.reviewCount > 5 ? 'gold' : 'normal';
  res.json(profile);
};

router.get('/profile', auth, profileHandler);

router.get('/me', auth, profileHandler);

router.post('/logout', auth, (req, res) => {
  res.status(204).end();
});

module.exports = router;
