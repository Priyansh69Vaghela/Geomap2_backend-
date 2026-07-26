const User = require('../models/userModel');

// Business logic for registering a new user
const registerUser = async ({ name, email, password, role }) => {
  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error('User already exists with this email.');
  }

  // Create new user (password is hashed automatically via pre-save hook)
  const newUser = await User.create({
    name,
    email,
    password,
    role: role || 'member'
  });

  return newUser;
};

// Business logic for user login
const loginUser = async ({ email, password }) => {
  // Find user by email
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error('Invalid email or password.');
  }

  // Check password match
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new Error('Invalid email or password.');
  }

  return user;
};

module.exports = {
  registerUser,
  loginUser
};
