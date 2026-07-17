const User = require('../models/User');
const { getDeviceHistory } = require('../services/deviceService');
const { checkSimSwap } = require('../services/simSwapService');
const { calculateTrustScore, getRiskLevel, getStatus } = require('../services/trustScoreService');

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully.',
      data: { user: user.toSafeObject() },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve profile.',
      error: error.message,
    });
  }
};

const getDeviceHistoryHandler = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const devices = getDeviceHistory(user);

    res.status(200).json({
      success: true,
      message: 'Device history retrieved successfully.',
      data: { devices },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve device history.',
      error: error.message,
    });
  }
};

const getTrustScore = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { trustScore, reasons } = calculateTrustScore(user);
    const simSwapStatus = await checkSimSwap(user);

    res.status(200).json({
      success: true,
      message: 'Trust score retrieved successfully.',
      data: {
        trustScore,
        riskLevel: getRiskLevel(trustScore),
        status: getStatus(trustScore),
        reasons,
        simSwapStatus,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve trust score.',
      error: error.message,
    });
  }
};

module.exports = {
  getProfile,
  getDeviceHistoryHandler,
  getTrustScore,
};
