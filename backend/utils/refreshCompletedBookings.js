const Booking = require('../models/Booking');
const Show = require('../models/Show');

const refreshCompletedBookings = async () => {
  const endedShows = await Show.find({ endTime: { $lte: new Date() } }).distinct('_id');
  if (endedShows.length) {
    await Booking.updateMany(
      { showId: { $in: endedShows }, status: 'confirmed' },
      { $set: { status: 'completed' } }
    );
  }
};

module.exports = refreshCompletedBookings;
