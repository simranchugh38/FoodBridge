const mongoose = require('mongoose');

const ngoSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    ngoName: {
      type: String,
      required: [true, 'NGO name is required'],
      trim: true,
    },
    registrationNumber: {
      type: String,
      required: [true, 'Registration number is required'],
      unique: true,
    },
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
    },
    contactPerson: {
      name: String,
      phone: String,
      email: String,
    },
    description: {
      type: String,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    website: String,
    verificationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    verificationNote: String,
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    verifiedAt: Date,
    totalMealsServed: {
      type: Number,
      default: 0,
    },
    totalDonationsCollected: {
      type: Number,
      default: 0,
    },
    documents: [
      {
        name: String,
        url: String,
        publicId: String,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('NGO', ngoSchema);
