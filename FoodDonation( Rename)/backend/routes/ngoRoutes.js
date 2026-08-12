const express = require('express');
const router = express.Router();
const { getNGOs, getMyNGOProfile, updateNGOProfile } = require('../controllers/ngoController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getNGOs);
router.get('/profile', protect, authorize('ngo'), getMyNGOProfile);
router.put('/profile', protect, authorize('ngo'), updateNGOProfile);

module.exports = router;
