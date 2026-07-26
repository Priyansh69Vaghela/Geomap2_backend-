const authService = require('../services/authService');
const { sendTokenCookie, clearTokenCookie } = require('../utils/jwtUtils');

// GET /login - Render login form
const renderLoginPage = (req, res) => {
  res.render('login', { title: 'Login - Family Guardian', error: null });
};

// GET /register - Render register form
const renderRegisterPage = (req, res) => {
  res.render('register', { title: 'Register - Family Guardian', error: null });
};

// POST /register - Process registration
const handleRegister = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.render('register', {
        title: 'Register - Family Guardian',
        error: 'Please fill in all required fields.'
      });
    }

    const user = await authService.registerUser({ name, email, password, role });
    sendTokenCookie(res, user);

    return res.redirect('/dashboard');
  } catch (error) {
    return res.render('register', {
      title: 'Register - Family Guardian',
      error: error.message
    });
  }
};

// POST /login - Process login
const handleLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.render('login', {
        title: 'Login - Family Guardian',
        error: 'Please enter both email and password.'
      });
    }

    const user = await authService.loginUser({ email, password });
    sendTokenCookie(res, user);

    return res.redirect('/dashboard');
  } catch (error) {
    return res.render('login', {
      title: 'Login - Family Guardian',
      error: error.message
    });
  }
};

// GET /logout - Process logout
const handleLogout = (req, res) => {
  clearTokenCookie(res);
  res.redirect('/login');
};

module.exports = {
  renderLoginPage,
  renderRegisterPage,
  handleRegister,
  handleLogin,
  handleLogout
};
