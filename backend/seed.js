require('dotenv').config();
const mongoose = require('mongoose');
const Movie = require('./models/Movie');
const connectDB = require('./config/database');

const sampleMovies = [
  {
    title: 'Inception',
    description: 'A science-fiction thriller about layered dreams and a high-stakes heist.',
    genre: 'Sci-Fi',
    language: 'English',
    duration: 148,
    releaseDate: '2010-07-16T00:00:00.000Z',
    director: 'Christopher Nolan',
    cast: [],
    posterUrl: 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg'
  },
  {
    title: 'The Dark Knight',
    description: 'A crime-action drama set in Gotham City.',
    genre: 'Action',
    language: 'English',
    duration: 152,
    releaseDate: '2008-07-18T00:00:00.000Z',
    director: 'Christopher Nolan',
    cast: [],
    posterUrl: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg'
  },
  {
    title: 'Interstellar',
    description: 'A science-fiction adventure about exploration beyond Earth.',
    genre: 'Sci-Fi',
    language: 'English',
    duration: 169,
    releaseDate: '2014-11-07T00:00:00.000Z',
    director: 'Christopher Nolan',
    cast: [],
    posterUrl: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg'
  },
  {
    title: 'Pulp Fiction',
    description: 'A crime drama told through intersecting storylines.',
    genre: 'Crime',
    language: 'English',
    duration: 154,
    releaseDate: '1994-10-14T00:00:00.000Z',
    director: 'Quentin Tarantino',
    cast: [],
    posterUrl: 'https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg'
  },
  {
    title: 'They Call Him OG',
    description: 'Sample action-movie record. Replace this description with verified details.',
    genre: 'Action',
    language: 'Telugu',
    duration: 150,
    releaseDate: '2025-09-25T00:00:00.000Z',
    director: 'Sujeeth',
    cast: [],
    posterUrl: 'https://media.themoviedb.org/t/p/w188_and_h282_bestv2/yHyvS4OMq8oij11Co9CbeMqLUo2.jpg'
  }
];

const seedMovies = async () => {
  await connectDB();
  try {
    const migration = await Movie.updateMany(
      { isActive: { $exists: false } },
      { $set: { isActive: true } }
    );
    for (const movie of sampleMovies) {
      await Movie.updateOne(
        { title: movie.title },
        {
          $set: movie,
          $setOnInsert: {
            isActive: true,
            averageRating: 0,
            totalReviewCount: 0,
            ratingCounts: {
              oneStar: 0,
              twoStars: 0,
              threeStars: 0,
              fourStars: 0,
              fiveStars: 0
            }
          }
        },
        { upsert: true, runValidators: true }
      );
    }
    if (migration.modifiedCount) {
      console.log(`Activated ${migration.modifiedCount} legacy movies`);
    }
    console.log(`Seeded ${sampleMovies.length} sample movies`);
  } finally {
    await mongoose.disconnect();
  }
};

seedMovies().catch((error) => {
  console.error(`Movie seed failed: ${error.message}`);
  process.exitCode = 1;
});
