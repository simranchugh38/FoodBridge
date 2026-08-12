const asyncHandler = require('express-async-handler');
const Donation = require('../models/Donation');
const User = require('../models/User');
const NGO = require('../models/NGO');
const { sendEmail, emailTemplates } = require('../utils/email');
const { cloudinary } = require('../config/cloudinary');

// @desc    Create donation
// @route   POST /api/donations
// @access  Private (donor)
const createDonation = asyncHandler(async (req, res) => {
  const { foodName, foodType, quantity, servings, expiryTime, pickupAddress, description } = req.body;

  const donationData = {
    donorId: req.user.id,
    foodName,
    foodType,
    quantity,
    servings: Number(servings),
    expiryTime: new Date(expiryTime),
    pickupAddress: typeof pickupAddress === 'string' ? JSON.parse(pickupAddress) : pickupAddress,
    description,
  };

  if (req.file) {
    donationData.image = req.file.path;
    donationData.imagePublicId = req.file.filename;
  }

  const donation = await Donation.create(donationData);
  await donation.populate('donorId', 'name email phone');

  // Send confirmation email
  const { subject, html } = emailTemplates.donationCreated(req.user.name, foodName);
  await sendEmail({ to: req.user.email, subject, html });

  res.status(201).json({ success: true, data: donation });
});

// @desc    Get all donations (with filters/pagination)
// @route   GET /api/donations
// @access  Private
const getDonations = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status, foodType, city, search } = req.query;
  const query = {};

  // Role-based filtering
  if (req.user.role === 'donor') {
    query.donorId = req.user.id;
  } else if (req.user.role === 'ngo') {
    if (status) {
      query.status = status;
    } else {
      query.status = 'pending'; // NGO sees available donations by default
    }
    // Filter out expired
    query.expiryTime = { $gt: new Date() };
  }

  if (status && req.user.role !== 'ngo') query.status = status;
  if (foodType) query.foodType = foodType;
  if (city) query['pickupAddress.city'] = { $regex: city, $options: 'i' };
  if (search) query.foodName = { $regex: search, $options: 'i' };

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Donation.countDocuments(query);

  const donations = await Donation.find(query)
    .populate('donorId', 'name email phone address')
    .populate('ngoId', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.status(200).json({
    success: true,
    count: donations.length,
    total,
    pages: Math.ceil(total / Number(limit)),
    currentPage: Number(page),
    data: donations,
  });
});

// @desc    Get single donation
// @route   GET /api/donations/:id
// @access  Private
const getDonation = asyncHandler(async (req, res) => {
  const donation = await Donation.findById(req.params.id)
    .populate('donorId', 'name email phone address')
    .populate('ngoId', 'name email phone')
    .populate('volunteerId', 'name email phone');

  if (!donation) {
    res.status(404);
    throw new Error('Donation not found');
  }

  res.status(200).json({ success: true, data: donation });
});

// @desc    Update donation
// @route   PUT /api/donations/:id
// @access  Private (donor/admin)
const updateDonation = asyncHandler(async (req, res) => {
  let donation = await Donation.findById(req.params.id);

  if (!donation) {
    res.status(404);
    throw new Error('Donation not found');
  }

  // Authorization check
  if (donation.donorId.toString() !== req.user.id && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this donation');
  }

  // Only allow update if pending
  if (donation.status !== 'pending' && req.user.role !== 'admin') {
    res.status(400);
    throw new Error('Cannot edit a donation that has already been accepted');
  }

  // Handle image upload
  if (req.file) {
    // Delete old image from cloudinary
    if (donation.imagePublicId) {
      await cloudinary.uploader.destroy(donation.imagePublicId);
    }
    req.body.image = req.file.path;
    req.body.imagePublicId = req.file.filename;
  }

  donation = await Donation.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('donorId', 'name email');

  res.status(200).json({ success: true, data: donation });
});

// @desc    Delete donation
// @route   DELETE /api/donations/:id
// @access  Private (donor/admin)
const deleteDonation = asyncHandler(async (req, res) => {
  const donation = await Donation.findById(req.params.id);

  if (!donation) {
    res.status(404);
    throw new Error('Donation not found');
  }

  if (donation.donorId.toString() !== req.user.id && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this donation');
  }

  // Delete image from cloudinary
  if (donation.imagePublicId) {
    await cloudinary.uploader.destroy(donation.imagePublicId);
  }

  await donation.deleteOne();

  res.status(200).json({ success: true, message: 'Donation deleted successfully' });
});

// @desc    Accept donation (NGO)
// @route   PUT /api/donations/:id/accept
// @access  Private (ngo)
const acceptDonation = asyncHandler(async (req, res) => {
  const donation = await Donation.findById(req.params.id).populate('donorId', 'name email');

  if (!donation) {
    res.status(404);
    throw new Error('Donation not found');
  }

  if (donation.status !== 'pending') {
    res.status(400);
    throw new Error('Donation is no longer available');
  }

  donation.status = 'accepted';
  donation.ngoId = req.user.id;
  donation.acceptedAt = Date.now();
  await donation.save();

  // Notify donor
  const { subject, html } = emailTemplates.donationAccepted(
    donation.donorId.name,
    donation.foodName,
    req.user.name
  );
  await sendEmail({ to: donation.donorId.email, subject, html });

  // Update NGO stats
  await NGO.findOneAndUpdate(
    { userId: req.user.id },
    { $inc: { totalDonationsCollected: 1 } }
  );

  res.status(200).json({ success: true, data: donation });
});

// @desc    Update donation status
// @route   PUT /api/donations/:id/status
// @access  Private
const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const donation = await Donation.findById(req.params.id).populate('donorId', 'name email');

  if (!donation) {
    res.status(404);
    throw new Error('Donation not found');
  }

  const validTransitions = {
    accepted: ['picked_up'],
    picked_up: ['delivered'],
  };

  if (validTransitions[donation.status] && !validTransitions[donation.status].includes(status)) {
    res.status(400);
    throw new Error(`Cannot change status from '${donation.status}' to '${status}'`);
  }

  donation.status = status;
  if (status === 'picked_up') donation.pickedUpAt = Date.now();
  if (status === 'delivered') {
    donation.deliveredAt = Date.now();
    // Update NGO meals served
    await NGO.findOneAndUpdate(
      { userId: donation.ngoId },
      { $inc: { totalMealsServed: donation.servings } }
    );
    // Notify donor
    const { subject, html } = emailTemplates.donationDelivered(
      donation.donorId.name,
      donation.foodName,
      donation.servings
    );
    await sendEmail({ to: donation.donorId.email, subject, html });
  }

  await donation.save();

  res.status(200).json({ success: true, data: donation });
});

// @desc    Get donor analytics
// @route   GET /api/donations/analytics/donor
// @access  Private (donor)
const getDonorAnalytics = asyncHandler(async (req, res) => {
  const donorId = req.user.id;

  const [stats, monthlyData] = await Promise.all([
    Donation.aggregate([
      { $match: { donorId: require('mongoose').Types.ObjectId(donorId) } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalServings: { $sum: '$servings' },
        },
      },
    ]),
    Donation.aggregate([
      { $match: { donorId: require('mongoose').Types.ObjectId(donorId) } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
  ]);

  const summary = { pending: 0, accepted: 0, picked_up: 0, delivered: 0, total: 0, totalServings: 0 };
  stats.forEach((s) => {
    summary[s._id] = s.count;
    summary.total += s.count;
    summary.totalServings += s.totalServings;
  });

  res.status(200).json({ success: true, data: { summary, monthlyData } });
});

// @desc    Get NGO analytics
// @route   GET /api/donations/analytics/ngo
// @access  Private (ngo)
const getNGOAnalytics = asyncHandler(async (req, res) => {
  const ngoId = req.user.id;
  const mongoose = require('mongoose');

  const [stats, ngoProfile, monthlyData] = await Promise.all([
    Donation.aggregate([
      { $match: { ngoId: mongoose.Types.ObjectId(ngoId) } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalServings: { $sum: '$servings' },
        },
      },
    ]),
    NGO.findOne({ userId: ngoId }),
    Donation.aggregate([
      { $match: { ngoId: mongoose.Types.ObjectId(ngoId) } },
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

  const summary = { accepted: 0, delivered: 0, active: 0, totalMealsServed: 0 };
  stats.forEach((s) => {
    if (s._id === 'accepted' || s._id === 'picked_up') summary.active += s.count;
    if (s._id === 'delivered') {
      summary.delivered = s.count;
      summary.totalMealsServed = s.totalServings;
    }
    summary.accepted += s.count;
  });

  res.status(200).json({
    success: true,
    data: {
      summary,
      ngoProfile,
      monthlyData,
    },
  });
});

module.exports = {
  createDonation,
  getDonations,
  getDonation,
  updateDonation,
  deleteDonation,
  acceptDonation,
  updateStatus,
  getDonorAnalytics,
  getNGOAnalytics,
};
