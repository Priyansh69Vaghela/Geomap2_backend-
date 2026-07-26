const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Registration routes
router.get('/register', authController.renderRegisterPage);
router.post('/register', authController.handleRegister);

// Login routes
router.get('/login', authController.renderLoginPage);
router.post('/login', authController.handleLogin);

// Logout route
router.get('/logout', authController.handleLogout);

module.exports = router;
