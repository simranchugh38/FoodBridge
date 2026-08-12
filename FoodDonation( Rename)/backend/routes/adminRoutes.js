// adminRoutes.js
const express = require('express');
const router = express.Router();
const {
  getAdminAnalytics,
  getUsers,
  toggleBlockUser,
  deleteUser,
  getNGOs,
  verifyNGO,
  getAllDonations,
  flagDonation,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/analytics', getAdminAnalytics);
router.get('/users', getUsers);
router.put('/users/:id/block', toggleBlockUser);
router.delete('/users/:id', deleteUser);
router.get('/ngos', getNGOs);
router.put('/ngos/:id/verify', verifyNGO);
router.get('/donations', getAllDonations);
router.put('/donations/:id/flag', flagDonation);

module.exports = router;
