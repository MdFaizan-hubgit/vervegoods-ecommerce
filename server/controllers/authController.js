const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!name || !name.trim() || !email || !email.trim() || !password) {
    throw new AppError('Name, email, and password are required.', 400);
  }
  if (password.length < 6) {
    throw new AppError('Password must be at least 6 characters long.', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'customer',
    phone: phone ? phone.trim() : '',
  });

  const token = generateToken(user);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    token,
    user: user.toSafeObject(),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !email.trim() || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = generateToken(user);

  res.json({
    success: true,
    message: 'Signed in successfully.',
    token,
    user: user.toSafeObject(),
  });
});

const logout = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: req.user.toSafeObject(),
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, avatar } = req.body;

  if (name !== undefined && name.trim().length < 2) {
    throw new AppError('Name must be at least 2 characters.', 400);
  }

  const updates = {};
  if (name !== undefined) updates.name = name.trim();
  if (phone !== undefined) updates.phone = phone.trim();
  if (avatar !== undefined) updates.avatar = avatar.trim();

  const updated = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    user: updated.toSafeObject(),
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw new AppError('Current password and new password are required.', 400);
  }
  if (newPassword.length < 6) {
    throw new AppError('New password must be at least 6 characters long.', 400);
  }

  const user = await User.findById(req.user._id).select('+passwordHash');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError('Current password is incorrect.', 400);
  }

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await user.save();

  res.json({
    success: true,
    message: 'Password updated successfully.',
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email || !email.trim()) {
    throw new AppError('Please provide your registered email address.', 400);
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user) {
    // Return generic response in production; for demo clarity still avoid leaking if desired,
    // or give clear feedback. We return a clean response without erroring.
    return res.json({
      success: true,
      message: 'If an account matches that email, a password reset code has been generated.',
    });
  }

  const rawCode = String(crypto.randomInt(100000, 999999));
  user.resetTokenHash = crypto.createHash('sha256').update(rawCode).digest('hex');
  user.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  res.json({
    success: true,
    message: 'Reset code generated (valid for 15 minutes).',
    ...(process.env.NODE_ENV !== 'production' ? { demoResetCode: rawCode } : {}),
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const { email, code, newPassword } = req.body;

  if (!email || !code || !newPassword) {
    throw new AppError('Email, reset code, and new password are required.', 400);
  }
  if (newPassword.length < 6) {
    throw new AppError('New password must be at least 6 characters long.', 400);
  }

  const hashedCode = crypto.createHash('sha256').update(String(code).trim()).digest('hex');
  const user = await User.findOne({
    email: email.trim().toLowerCase(),
    resetTokenHash: hashedCode,
    resetTokenExpires: { $gt: new Date() },
  }).select('+passwordHash +resetTokenHash +resetTokenExpires');

  if (!user) {
    throw new AppError('Invalid or expired reset code.', 400);
  }

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();

  res.json({
    success: true,
    message: 'Password has been reset successfully. You can now sign in.',
  });
});

module.exports = {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
};
