const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { registerDevice } = require('../services/deviceService');
const { analyzeLogin } = require('../services/fraudDetector');
const { calculateTrustScore } = require('../services/trustScoreService');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.',
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const user = await User.create({ name, email, password, phone });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Registration successful.',
      data: {
        user: user.toSafeObject(),
        token,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Registration failed.',
      error: error.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password, deviceId, deviceName, userAgent, location, ipAddress } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      user.failedLoginAttempts += 1;
      await user.save();

      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    user.failedLoginAttempts = 0;
    user.lastLoginAt = new Date();

    if (deviceId) {
      registerDevice(user, { deviceId, deviceName, userAgent });
    }

    user.loginHistory.push({
      ipAddress,
      location,
      deviceId,
      success: true,
      timestamp: new Date(),
    });

    const fraudAnalysis = analyzeLogin(user, { deviceId, location });
    const { trustScore } = calculateTrustScore(user, { deviceId, location });

    user.trustScore = trustScore;
    await user.save();

    const token = generateToken(user._id);
    const safeUser = await User.findById(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        user: safeUser.toSafeObject(),
        token,
        fraudAnalysis,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Login failed.',
      error: error.message,
    });
  }
};

module.exports = {
  register,
  login,
};
