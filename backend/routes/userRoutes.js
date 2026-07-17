const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  getProfile,
  getDeviceHistoryHandler,
  getTrustScore,
} = require('../controllers/userController');

const router = express.Router();

router.use(authMiddleware);

router.get('/profile', getProfile);
router.get('/devices', getDeviceHistoryHandler);
router.get('/trust-score', getTrustScore);

module.exports = router;
