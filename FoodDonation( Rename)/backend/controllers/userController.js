const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const NGO = require('../models/NGO');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  let ngoProfile = null;

  if (user.role === 'ngo') {
    ngoProfile = await NGO.findOne({ userId: user._id });
  }

  res.status(200).json({ success: true, data: { user, ngoProfile } });
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'phone', 'address', 'avatar'];
  const updates = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.user.id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ success: true, data: user });
});

module.exports = { getProfile, updateProfile };
