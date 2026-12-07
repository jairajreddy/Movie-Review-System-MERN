const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

const auth = async (req, res, next) => {
  const authorization = req.get('Authorization') || '';
  const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) return next(new ApiError(401, 'Authentication required'));

  let claims;
  try {
    claims = jwt.verify(tokenMatch[1], process.env.JWT_SECRET);
  } catch {
    return next(new ApiError(401, 'Token is invalid or expired'));
  }

  const user = await User.findById(claims.userId);
  if (!user) return next(new ApiError(401, 'Account no longer exists'));
  req.user = user;
  next();
};

module.exports = auth;
