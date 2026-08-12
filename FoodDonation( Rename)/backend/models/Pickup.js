const mongoose = require('mongoose');

const pickupSchema = new mongoose.Schema(
  {
    donationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donation',
      required: true,
    },
    volunteerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    ngoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    pickupStatus: {
      type: String,
      enum: ['assigned', 'in_progress', 'completed', 'failed'],
      default: 'assigned',
    },
    scheduledTime: Date,
    completedAt: Date,
    notes: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Pickup', pickupSchema);
