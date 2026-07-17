const {
  calculateTrustScore,
  getRiskLevel,
  getStatus,
} = require('./trustScoreService');

/**
 * Analyzes user activity and returns a fraud assessment.
 */
const analyzeActivity = (user, context = {}) => {
  const { trustScore, reasons } = calculateTrustScore(user, context);
  const riskLevel = getRiskLevel(trustScore);
  const status = getStatus(trustScore);

  const isSuspicious = status === 'SUSPICIOUS' || status === 'FRAUD';

  return {
    trustScore,
    riskLevel,
    status,
    reasons,
    isSuspicious,
    shouldBlock: status === 'FRAUD' || riskLevel === 'CRITICAL',
    isHighRisk: riskLevel === 'HIGH' || riskLevel === 'CRITICAL',
  };
};

const isHighRisk = (riskLevel) => riskLevel === 'HIGH' || riskLevel === 'CRITICAL';

const analyzeTransaction = (user, transactionData) => {
  return analyzeActivity(user, {
    deviceId: transactionData.deviceId,
    location: transactionData.location,
    amount: transactionData.amount,
  });
};

const analyzeLogin = (user, loginData) => {
  return analyzeActivity(user, {
    deviceId: loginData.deviceId,
    location: loginData.location,
  });
};

module.exports = {
  analyzeActivity,
  analyzeTransaction,
  analyzeLogin,
  isHighRisk,
};
