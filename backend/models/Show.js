const mongoose = require('mongoose');

const showSchema = new mongoose.Schema({
  movieId: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true, index: true },
  startTime: { type: Date, required: true, index: true },
  endTime: { type: Date, required: true },
  ticketPrice: { type: Number, required: true, min: 0 },
  totalSeats: { type: Number, required: true, min: 1, validate: Number.isInteger },
  availableSeats: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator(value) {
        return Number.isInteger(value) && value <= this.totalSeats;
      },
      message: 'Available seats must be a whole number within total capacity'
    }
  },
  status: { type: String, enum: ['scheduled', 'cancelled'], default: 'scheduled', required: true }
}, { timestamps: true });

showSchema.pre('validate', function (next) {
  if (this.endTime <= this.startTime) {
    this.invalidate('endTime', 'Show end time must be after its start time');
  }
  next();
});

showSchema.index({ movieId: 1, startTime: 1, status: 1 });

module.exports = mongoose.model('Show', showSchema);
