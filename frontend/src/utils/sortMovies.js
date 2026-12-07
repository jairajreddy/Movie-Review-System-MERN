const timestamp = (value) => {
  const parsed = new Date(value).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
};

const newestAddedFirst = (first, second) => (
  timestamp(second.createdAt) - timestamp(first.createdAt)
  || String(second._id).localeCompare(String(first._id))
);

export const sortMovies = (movies, sort) => [...movies].sort((first, second) => {
  if (sort === 'release') {
    return timestamp(second.releaseDate) - timestamp(first.releaseDate)
      || newestAddedFirst(first, second);
  }
  if (sort === 'rating') {
    return (Number(second.averageRating) || 0) - (Number(first.averageRating) || 0)
      || newestAddedFirst(first, second);
  }
  if (sort === 'rating-asc') {
    return (Number(first.averageRating) || 0) - (Number(second.averageRating) || 0)
      || newestAddedFirst(first, second);
  }
  if (sort === 'title') {
    return first.title.localeCompare(second.title) || newestAddedFirst(first, second);
  }
  return newestAddedFirst(first, second);
});
