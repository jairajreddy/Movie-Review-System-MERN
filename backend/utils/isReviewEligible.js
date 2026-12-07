const isReviewEligible = (booking, now = new Date()) => (
  Boolean(
    booking
    && booking.status !== 'cancelled'
    && booking.showId
    && new Date(booking.showId.endTime) <= now
  )
);

module.exports = isReviewEligible;
