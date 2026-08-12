const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Donation = require('../models/Donation');
const NGO = require('../models/NGO');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([User.deleteMany(), Donation.deleteMany(), NGO.deleteMany()]);
    console.log('🗑️  Cleared existing data');

    // Create Admin
    const admin = await User.create({
      name: 'FoodBridge Admin',
      email: process.env.ADMIN_EMAIL || 'admin@foodbridge.com',
      phone: '9999999999',
      password: process.env.ADMIN_PASSWORD || 'Admin@123',
      role: 'admin',
      address: { city: 'Mumbai', state: 'Maharashtra' },
    });
    console.log('👤 Admin created:', admin.email);

    // Create sample Donor
    const donor = await User.create({
      name: 'Rahul Sharma',
      email: 'donor@foodbridge.com',
      phone: '9876543210',
      password: 'Donor@123',
      role: 'donor',
      address: { street: '123 Main St', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
    });

    // Create sample NGO User
    const ngoUser = await User.create({
      name: 'Anita Singh',
      email: 'ngo@foodbridge.com',
      phone: '9123456789',
      password: 'NGO@123',
      role: 'ngo',
      isVerified: true,
      address: { city: 'Mumbai', state: 'Maharashtra' },
    });

    // Create NGO Profile
    const ngo = await NGO.create({
      userId: ngoUser._id,
      ngoName: 'Feed India Foundation',
      registrationNumber: 'NGO-MH-2024-001',
      address: { city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
      contactPerson: { name: 'Anita Singh', phone: '9123456789', email: 'ngo@foodbridge.com' },
      description: 'We work to eliminate hunger by collecting and distributing surplus food.',
      verificationStatus: 'approved',
      totalMealsServed: 5000,
      totalDonationsCollected: 150,
    });

    // Create Volunteer
    await User.create({
      name: 'Vikram Patel',
      email: 'volunteer@foodbridge.com',
      phone: '9012345678',
      password: 'Vol@123',
      role: 'volunteer',
      address: { city: 'Mumbai', state: 'Maharashtra' },
    });

    // Create sample donations
    const donations = [
      {
        donorId: donor._id,
        foodName: 'Biryani',
        foodType: 'non-veg',
        quantity: '10 kg',
        servings: 50,
        expiryTime: new Date(Date.now() + 4 * 60 * 60 * 1000),
        pickupAddress: { street: '123 Main St', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
        description: 'Freshly cooked chicken biryani from wedding event',
        status: 'pending',
      },
      {
        donorId: donor._id,
        foodName: 'Dal Rice',
        foodType: 'veg',
        quantity: '5 kg',
        servings: 25,
        expiryTime: new Date(Date.now() + 6 * 60 * 60 * 1000),
        pickupAddress: { street: '456 Park Ave', city: 'Mumbai', state: 'Maharashtra', pincode: '400002' },
        description: 'Cooked dal rice from office cafeteria',
        status: 'accepted',
        ngoId: ngoUser._id,
        acceptedAt: new Date(),
      },
      {
        donorId: donor._id,
        foodName: 'Fruit Basket',
        foodType: 'vegan',
        quantity: '20 kg',
        servings: 40,
        expiryTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
        pickupAddress: { street: '789 Market Rd', city: 'Mumbai', state: 'Maharashtra', pincode: '400003' },
        description: 'Mixed fruits: apples, bananas, oranges',
        status: 'delivered',
        ngoId: ngoUser._id,
        deliveredAt: new Date(),
      },
    ];

    await Donation.insertMany(donations);

    console.log('\n✅ Seed data created successfully!\n');
    console.log('Test Accounts:');
    console.log('─────────────────────────────────────────');
    console.log('👤 Admin:     admin@foodbridge.com  / Admin@123');
    console.log('🤝 Donor:     donor@foodbridge.com  / Donor@123');
    console.log('🏢 NGO:       ngo@foodbridge.com    / NGO@123');
    console.log('🚴 Volunteer: volunteer@foodbridge.com / Vol@123');
    console.log('─────────────────────────────────────────\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
