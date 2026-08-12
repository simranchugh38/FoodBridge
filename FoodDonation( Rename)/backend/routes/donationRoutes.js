const express = require('express');
const router = express.Router();
const {
  createDonation,
  getDonations,
  getDonation,
  updateDonation,
  deleteDonation,
  acceptDonation,
  updateStatus,
  getDonorAnalytics,
  getNGOAnalytics,
} = require('../controllers/donationController');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.get('/analytics/donor', protect, authorize('donor'), getDonorAnalytics);
router.get('/analytics/ngo', protect, authorize('ngo'), getNGOAnalytics);

router
  .route('/')
  .get(protect, getDonations)
  .post(protect, authorize('donor'), upload.single('image'), createDonation);

router
  .route('/:id')
  .get(protect, getDonation)
  .put(protect, authorize('donor', 'admin'), upload.single('image'), updateDonation)
  .delete(protect, authorize('donor', 'admin'), deleteDonation);

router.put('/:id/accept', protect, authorize('ngo'), acceptDonation);
router.put('/:id/status', protect, authorize('ngo', 'volunteer', 'admin'), updateStatus);

module.exports = router;
