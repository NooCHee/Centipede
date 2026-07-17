const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { analyzeTransaction, analyzeLogin } = require('../services/fraudDetector');
const { checkSimSwap } = require('../services/simSwapService');
const { getAlertsByUser } = require('../services/alertService');

const analyzeTransactionHandler = async (req, res) => {
  try {
    const { amount, deviceId, location } = req.body;

    const user = await User.findById(req.user._id);
    const fraudAnalysis = analyzeTransaction(user, { amount, deviceId, location });

    res.status(200).json({
      success: true,
      message: 'Transaction analysis complete.',
      data: fraudAnalysis,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Transaction analysis failed.',
      error: error.message,
    });
  }
};

const analyzeLoginHandler = async (req, res) => {
  try {
    const { deviceId, location } = req.body;

    const user = await User.findById(req.user._id);
    const fraudAnalysis = analyzeLogin(user, { deviceId, location });

    res.status(200).json({
      success: true,
      message: 'Login analysis complete.',
      data: fraudAnalysis,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Login analysis failed.',
      error: error.message,
    });
  }
};

const getAlerts = async (req, res) => {
  try {
    const alerts = await getAlertsByUser(req.user._id);

    res.status(200).json({
      success: true,
      message: 'Alerts retrieved successfully.',
      data: { alerts },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve alerts.',
      error: error.message,
    });
  }
};

const explainTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found.',
      });
    }

    const user = await User.findById(req.user._id);
    const simSwapStatus = await checkSimSwap(user);
    const analysis = analyzeTransaction(user, {
      amount: transaction.amount,
      deviceId: transaction.deviceId,
      location: transaction.location,
    });

    res.status(200).json({
      success: true,
      message: 'Transaction explanation generated.',
      data: {
        transactionId: transaction._id,
        trustScore: analysis.trustScore,
        riskLevel: analysis.riskLevel,
        status: analysis.status,
        reasons: analysis.reasons,
        simSwapStatus,
        transactionStatus: transaction.status,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to explain transaction.',
      error: error.message,
    });
  }
};

module.exports = {
  analyzeTransactionHandler,
  analyzeLoginHandler,
  getAlerts,
  explainTransaction,
};
