const Alert = require('../models/Alert');
const { isHighRisk } = require('./fraudDetector');
const notificationService = require('./notificationService');

const createAlertService = (deps = {}) => {
  const {
    alertModel = Alert,
    notifications = notificationService,
    highRiskCheck = isHighRisk,
  } = deps;

  const saveAlert = async ({ userId, transactionId, fraudAnalysis, metadata = {} }) => {
    return alertModel.create({
      user: userId,
      transaction: transactionId,
      type: 'TRANSACTION',
      status: fraudAnalysis.status,
      riskLevel: fraudAnalysis.riskLevel,
      trustScore: fraudAnalysis.trustScore,
      reasons: fraudAnalysis.reasons,
      metadata,
    });
  };

  /**
   * Handles post-transaction alerting.
   * Persists and notifies only when fraudDetector reports HIGH or CRITICAL risk.
   */
  const handleTransactionAlert = async ({ user, transaction, fraudAnalysis, metadata = {} }) => {
    if (!highRiskCheck(fraudAnalysis.riskLevel)) {
      return null;
    }

    const alert = await saveAlert({
      userId: user._id,
      transactionId: transaction._id,
      fraudAnalysis,
      metadata,
    });

    const delivery = await notifications.sendFraudAlert({ user, alert });

    return { alert, delivery };
  };

  const getAlertsByUser = async (userId, options = {}) => {
    const { limit = 50, populateTransaction = true } = options;

    let query = alertModel.find({ user: userId }).sort({ createdAt: -1 }).limit(limit);

    if (populateTransaction) {
      query = query.populate('transaction', 'amount status createdAt');
    }

    return query;
  };

  return {
    handleTransactionAlert,
    getAlertsByUser,
    saveAlert,
  };
};

const alertService = createAlertService();

module.exports = {
  createAlertService,
  handleTransactionAlert: alertService.handleTransactionAlert,
  getAlertsByUser: alertService.getAlertsByUser,
  saveAlert: alertService.saveAlert,
};
