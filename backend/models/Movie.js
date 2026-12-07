const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  genre: { type: String, required: true, trim: true },
  language: { type: String, required: true, trim: true },
  duration: { type: Number, required: true, min: 1 },
  releaseDate: { type: Date, required: true },
  director: { type: String, required: true, trim: true },
  cast: { type: [String], default: [] },
  posterUrl: { type: String, trim: true, default: '' },
  isActive: { type: Boolean, default: true },
  averageRating: { type: Number, default: 0, min: 0, max: 5 },
  totalReviewCount: { type: Number, default: 0, min: 0 },
  ratingCounts: {
    oneStar: { type: Number, default: 0, min: 0 },
    twoStars: { type: Number, default: 0, min: 0 },
    threeStars: { type: Number, default: 0, min: 0 },
    fourStars: { type: Number, default: 0, min: 0 },
    fiveStars: { type: Number, default: 0, min: 0 }
  }
}, { timestamps: true });

movieSchema.index({ isActive: 1, title: 1 });
movieSchema.index({ genre: 1, language: 1 });

module.exports = mongoose.model('Movie', movieSchema);
