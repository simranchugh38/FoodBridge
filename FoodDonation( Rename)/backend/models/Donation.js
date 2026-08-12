const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema(
  {
    donorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    foodName: {
      type: String,
      required: [true, 'Food name is required'],
      trim: true,
      maxlength: [100, 'Food name cannot exceed 100 characters'],
    },
    foodType: {
      type: String,
      enum: ['veg', 'non-veg', 'vegan', 'mixed'],
      required: [true, 'Food type is required'],
    },
    quantity: {
      type: String,
      required: [true, 'Quantity is required'],
    },
    servings: {
      type: Number,
      required: [true, 'Number of servings is required'],
      min: [1, 'Servings must be at least 1'],
    },
    expiryTime: {
      type: Date,
      required: [true, 'Expiry time is required'],
    },
    pickupAddress: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: String,
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    image: {
      type: String,
      default: '',
    },
    imagePublicId: String,
    status: {
      type: String,
      enum: ['pending', 'accepted', 'picked_up', 'delivered', 'expired', 'cancelled'],
      default: 'pending',
    },
    ngoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    volunteerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    acceptedAt: Date,
    pickedUpAt: Date,
    deliveredAt: Date,
    isFlagged: {
      type: Boolean,
      default: false,
    },
    flagReason: String,
  },
  { timestamps: true }
);

// Index for geospatial queries and common filters
donationSchema.index({ status: 1, createdAt: -1 });
donationSchema.index({ donorId: 1 });
donationSchema.index({ ngoId: 1 });
donationSchema.index({ 'pickupAddress.city': 1 });

// Virtual: is expired?
donationSchema.virtual('isExpired').get(function () {
  return this.expiryTime < new Date();
});

module.exports = mongoose.model('Donation', donationSchema);
