const ApiError = require('../utils/ApiError');

const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return next(new ApiError(403, 'Administrator access required'));
  }
  next();
};

module.exports = requireAdmin;
