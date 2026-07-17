const Transaction = require('../models/Transaction');
const User = require('../models/User');
const { analyzeTransaction } = require('../services/fraudDetector');
const { handleTransactionAlert } = require('../services/alertService');

const createTransaction = async (req, res) => {
  try {
    const { amount, currency, type, description, deviceId, location, ipAddress } = req.body;

    if (amount === undefined || amount === null) {
      return res.status(400).json({
        success: false,
        message: 'Transaction amount is required.',
      });
    }

    const user = await User.findById(req.user._id);
    const fraudAnalysis = analyzeTransaction(user, { amount, deviceId, location });

    let status = 'approved';
    if (fraudAnalysis.shouldBlock) status = 'blocked';
    else if (fraudAnalysis.isSuspicious) status = 'flagged';

    const transaction = await Transaction.create({
      user: req.user._id,
      amount,
      currency,
      type,
      description,
      deviceId,
      location,
      ipAddress,
      status,
      trustScore: fraudAnalysis.trustScore,
      riskLevel: fraudAnalysis.riskLevel,
      fraudReasons: fraudAnalysis.reasons,
    });

    user.trustScore = fraudAnalysis.trustScore;
    await user.save();

    const alertResult = await handleTransactionAlert({
      user,
      transaction,
      fraudAnalysis,
      metadata: { amount, location, deviceId },
    });

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully.',
      data: {
        transaction,
        fraudAnalysis,
        alert: alertResult?.alert || null,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create transaction.',
      error: error.message,
    });
  }
};

const getTransactionHistory = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      message: 'Transaction history retrieved successfully.',
      data: { transactions },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve transaction history.',
      error: error.message,
    });
  }
};

module.exports = {
  createTransaction,
  getTransactionHistory,
};
