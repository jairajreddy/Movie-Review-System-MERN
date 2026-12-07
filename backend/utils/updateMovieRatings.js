const Movie = require('../models/Movie');
const Review = require('../models/Review');

const updateMovieRatings = async (movieId) => {
  const [summary] = await Review.aggregate([
    { $match: { movieId } },
    {
      $group: {
        _id: '$movieId',
        averageRating: { $avg: '$rating' },
        totalReviewCount: { $sum: 1 },
        oneStar: { $sum: { $cond: [{ $eq: ['$rating', 1] }, 1, 0] } },
        twoStars: { $sum: { $cond: [{ $eq: ['$rating', 2] }, 1, 0] } },
        threeStars: { $sum: { $cond: [{ $eq: ['$rating', 3] }, 1, 0] } },
        fourStars: { $sum: { $cond: [{ $eq: ['$rating', 4] }, 1, 0] } },
        fiveStars: { $sum: { $cond: [{ $eq: ['$rating', 5] }, 1, 0] } }
      }
    }
  ]);

  await Movie.updateOne(
    { _id: movieId },
    {
      $set: {
        averageRating: summary ? Number(summary.averageRating.toFixed(2)) : 0,
        totalReviewCount: summary ? summary.totalReviewCount : 0,
        ratingCounts: summary ? {
          oneStar: summary.oneStar,
          twoStars: summary.twoStars,
          threeStars: summary.threeStars,
          fourStars: summary.fourStars,
          fiveStars: summary.fiveStars
        } : { oneStar: 0, twoStars: 0, threeStars: 0, fourStars: 0, fiveStars: 0 }
      }
    }
  );
};

module.exports = updateMovieRatings;
