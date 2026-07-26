const jwt = require('jsonwebtoken');
const config = require('../config/config');

// Generate JWT token and set it in HttpOnly cookie
const sendTokenCookie = (res, user) => {
  const payload = { id: user._id, role: user.role, name: user.name };

  // Sign JWT token valid for 7 days
  const token = jwt.sign(payload, config.JWT_SECRET);

  // Cookie options
  // const cookieOptions = {
  //   httpOnly: true, // Prevents XSS attacks
  //   maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  // };

  res.cookie('token', token);
  return token;
};

// Clear token cookie on logout
const clearTokenCookie = (res) => {
  res.clearCookie('token');
};

module.exports = {
  sendTokenCookie,
  clearTokenCookie
};
