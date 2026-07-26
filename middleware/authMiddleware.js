const jwt = require('jsonwebtoken');
const config = require('../config/config');
const User = require('../models/userModel');

// Protect Routes: Verify JWT token in cookies
const protect = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.redirect('/login');
    }

    // Verify token
    const decoded = jwt.verify(token, config.JWT_SECRET);
    
    // Fetch current user from DB
    const currentUser = await User.findById(decoded.id).select('-password');
    if (!currentUser) {
      res.clearCookie('token');
      return res.redirect('/login');
    }

    // Attach user to req and locals for EJS views
    req.user = currentUser;
    res.locals.user = currentUser;
    next();
  } catch (error) {
    res.clearCookie('token');
    return res.redirect('/login');
  }
};

// Admin Authorization Middleware
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).render('error', { 
    title: 'Access Denied', 
    message: 'Only Family Head (Admin) can access this page.' 
  });
};

// Member Authorization Middleware
const memberOnly = (req, res, next) => {
  if (req.user && req.user.role === 'member') {
    return next();
  }
  return res.status(403).render('error', { 
    title: 'Access Denied', 
    message: 'Only Family Members can access this page.' 
  });
};

module.exports = {
  protect,
  adminOnly,
  memberOnly
};
