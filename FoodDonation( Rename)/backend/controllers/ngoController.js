const asyncHandler = require('express-async-handler');
const NGO = require('../models/NGO');

// @desc    Get all approved NGOs
// @route   GET /api/ngos
// @access  Public
const getNGOs = asyncHandler(async (req, res) => {
  const ngos = await NGO.find({ verificationStatus: 'approved' })
    .populate('userId', 'name email phone')
    .sort({ totalMealsServed: -1 });

  res.status(200).json({ success: true, count: ngos.length, data: ngos });
});

// @desc    Get NGO by userId
// @route   GET /api/ngos/profile
// @access  Private (ngo)
const getMyNGOProfile = asyncHandler(async (req, res) => {
  const ngo = await NGO.findOne({ userId: req.user.id }).populate('userId', 'name email phone');

  if (!ngo) {
    res.status(404);
    throw new Error('NGO profile not found');
  }

  res.status(200).json({ success: true, data: ngo });
});

// @desc    Update NGO profile
// @route   PUT /api/ngos/profile
// @access  Private (ngo)
const updateNGOProfile = asyncHandler(async (req, res) => {
  const ngo = await NGO.findOneAndUpdate(
    { userId: req.user.id },
    req.body,
    { new: true, runValidators: true }
  );

  if (!ngo) {
    res.status(404);
    throw new Error('NGO profile not found');
  }

  res.status(200).json({ success: true, data: ngo });
});

module.exports = { getNGOs, getMyNGOProfile, updateNGOProfile };
