const express = require('express');
const router = express.Router();
const asyncHandler = require('express-async-handler');
const Pickup = require('../models/Pickup');
const Donation = require('../models/Donation');
const { protect, authorize } = require('../middleware/auth');

// @desc    Register for pickup task
// @route   POST /api/pickups
router.post(
  '/',
  protect,
  authorize('volunteer'),
  asyncHandler(async (req, res) => {
    const { donationId, scheduledTime } = req.body;

    const donation = await Donation.findById(donationId);
    if (!donation || donation.status !== 'accepted') {
      res.status(400);
      throw new Error('Donation not available for pickup');
    }

    const pickup = await Pickup.create({
      donationId,
      volunteerId: req.user.id,
      ngoId: donation.ngoId,
      scheduledTime,
    });

    donation.volunteerId = req.user.id;
    await donation.save();

    res.status(201).json({ success: true, data: pickup });
  })
);

// @desc    Get volunteer pickups
// @route   GET /api/pickups/my
router.get(
  '/my',
  protect,
  authorize('volunteer'),
  asyncHandler(async (req, res) => {
    const pickups = await Pickup.find({ volunteerId: req.user.id })
      .populate('donationId')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: pickups });
  })
);

// @desc    Update pickup status
// @route   PUT /api/pickups/:id
router.put(
  '/:id',
  protect,
  authorize('volunteer'),
  asyncHandler(async (req, res) => {
    const pickup = await Pickup.findById(req.params.id);
    if (!pickup) {
      res.status(404);
      throw new Error('Pickup not found');
    }
    if (pickup.volunteerId.toString() !== req.user.id) {
      res.status(403);
      throw new Error('Not authorized');
    }
    pickup.pickupStatus = req.body.pickupStatus;
    if (req.body.pickupStatus === 'completed') pickup.completedAt = Date.now();
    await pickup.save();

    res.status(200).json({ success: true, data: pickup });
  })
);

module.exports = router;
