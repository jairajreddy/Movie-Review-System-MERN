const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  bookingId: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  movieId: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true, index: true },
  showId: { type: mongoose.Schema.Types.ObjectId, ref: 'Show', required: true, index: true },
  numberOfTickets: { type: Number, required: true, min: 1, validate: Number.isInteger },
  totalAmount: { type: Number, required: true, min: 0 },
  status: {
    type: String,
    enum: ['confirmed', 'completed', 'cancelled'],
    default: 'confirmed',
    required: true,
    index: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
