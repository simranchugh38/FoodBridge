const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Donation = require('../models/Donation');
const NGO = require('../models/NGO');

// @desc    Get admin dashboard analytics
// @route   GET /api/admin/analytics
// @access  Private (admin)
const getAdminAnalytics = asyncHandler(async (req, res) => {
  const mongoose = require('mongoose');

  const [userStats, donationStats, ngoStats, monthlyDonations] = await Promise.all([
    User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]),
    Donation.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 }, servings: { $sum: '$servings' } } },
    ]),
    NGO.aggregate([
      { $group: { _id: '$verificationStatus', count: { $sum: 1 } } },
    ]),
    Donation.aggregate([
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
          servings: { $sum: '$servings' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
  ]);

  const totalUsers = userStats.reduce((sum, u) => sum + u.count, 0);
  const totalDonations = donationStats.reduce((sum, d) => sum + d.count, 0);
  const totalMeals = donationStats
    .filter((d) => d._id === 'delivered')
    .reduce((sum, d) => sum + d.servings, 0);

  const userBreakdown = {};
  userStats.forEach((u) => (userBreakdown[u._id] = u.count));

  const donationBreakdown = {};
  donationStats.forEach((d) => (donationBreakdown[d._id] = d.count));

  const ngoBreakdown = {};
  ngoStats.forEach((n) => (ngoBreakdown[n._id] = n.count));

  res.status(200).json({
    success: true,
    data: {
      totalUsers,
      totalDonations,
      totalMeals,
      totalNGOs: ngoBreakdown.approved || 0,
      pendingNGOs: ngoBreakdown.pending || 0,
      userBreakdown,
      donationBreakdown,
      ngoBreakdown,
      monthlyDonations,
    },
  });
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (admin)
const getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, role, search, status } = req.query;
  const query = {};

  if (role) query.role = role;
  if (search) query.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
  ];
  if (status === 'blocked') query.isBlocked = true;
  if (status === 'active') query.isBlocked = false;

  const skip = (Number(page) - 1) * Number(limit);
  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.status(200).json({
    success: true,
    count: users.length,
    total,
    pages: Math.ceil(total / Number(limit)),
    data: users,
  });
});

// @desc    Block/Unblock user
// @route   PUT /api/admin/users/:id/block
// @access  Private (admin)
const toggleBlockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (user.role === 'admin') {
    res.status(400);
    throw new Error('Cannot block an admin user');
  }

  user.isBlocked = !user.isBlocked;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: `User ${user.isBlocked ? 'blocked' : 'unblocked'} successfully`,
    data: user,
  });
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (admin)
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (user.role === 'admin') {
    res.status(400);
    throw new Error('Cannot delete an admin user');
  }

  await user.deleteOne();

  res.status(200).json({ success: true, message: 'User deleted successfully' });
});

// @desc    Get all NGOs (pending verification)
// @route   GET /api/admin/ngos
// @access  Private (admin)
const getNGOs = asyncHandler(async (req, res) => {
  const { status = 'pending', page = 1, limit = 10 } = req.query;
  const query = {};
  if (status !== 'all') query.verificationStatus = status;

  const skip = (Number(page) - 1) * Number(limit);
  const total = await NGO.countDocuments(query);
  const ngos = await NGO.find(query)
    .populate('userId', 'name email phone')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.status(200).json({
    success: true,
    count: ngos.length,
    total,
    pages: Math.ceil(total / Number(limit)),
    data: ngos,
  });
});

// @desc    Verify NGO
// @route   PUT /api/admin/ngos/:id/verify
// @access  Private (admin)
const verifyNGO = asyncHandler(async (req, res) => {
  const { status, note } = req.body; // status: 'approved' | 'rejected'

  const ngo = await NGO.findById(req.params.id).populate('userId', 'name email');

  if (!ngo) {
    res.status(404);
    throw new Error('NGO not found');
  }

  ngo.verificationStatus = status;
  ngo.verificationNote = note;
  ngo.verifiedBy = req.user.id;
  ngo.verifiedAt = Date.now();
  await ngo.save();

  // Update user isVerified
  if (status === 'approved') {
    await User.findByIdAndUpdate(ngo.userId._id, { isVerified: true });
  }

  res.status(200).json({ success: true, data: ngo, message: `NGO ${status} successfully` });
});

// @desc    Get all donations (admin)
// @route   GET /api/admin/donations
// @access  Private (admin)
const getAllDonations = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, flagged } = req.query;
  const query = {};

  if (status) query.status = status;
  if (flagged === 'true') query.isFlagged = true;

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Donation.countDocuments(query);
  const donations = await Donation.find(query)
    .populate('donorId', 'name email')
    .populate('ngoId', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.status(200).json({
    success: true,
    count: donations.length,
    total,
    pages: Math.ceil(total / Number(limit)),
    data: donations,
  });
});

// @desc    Flag/remove donation
// @route   PUT /api/admin/donations/:id/flag
// @access  Private (admin)
const flagDonation = asyncHandler(async (req, res) => {
  const donation = await Donation.findByIdAndUpdate(
    req.params.id,
    { isFlagged: true, flagReason: req.body.reason },
    { new: true }
  );

  if (!donation) {
    res.status(404);
    throw new Error('Donation not found');
  }

  res.status(200).json({ success: true, data: donation });
});

module.exports = {
  getAdminAnalytics,
  getUsers,
  toggleBlockUser,
  deleteUser,
  getNGOs,
  verifyNGO,
  getAllDonations,
  flagDonation,
};
