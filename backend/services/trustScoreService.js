/**
 * Modular trust score calculator.
 * Each factor returns a score adjustment (-100 to +100 contribution).
 * Final score is clamped to 0-100.
 */

const FACTORS = {
  phoneVerified: (user) => (user.phoneVerified ? 15 : -10),
  deviceRecognized: (user, context) => {
    if (!context.deviceId) return 0;
    const known = user.devices?.some((d) => d.deviceId === context.deviceId);
    return known ? 15 : -20;
  },
  simSwap: (user) => {
    if (!user.simSwapDetected) return 10;
    const daysSinceSwap = user.simSwapDetectedAt
      ? (Date.now() - user.simSwapDetectedAt.getTime()) / (1000 * 60 * 60 * 24)
      : 0;
    return daysSinceSwap < 7 ? -30 : -10;
  },
  failedLoginAttempts: (user) => {
    if (user.failedLoginAttempts === 0) return 5;
    if (user.failedLoginAttempts < 3) return -5;
    return -20;
  },
  loginLocation: (user, context) => {
    if (!context.location || !user.loginHistory?.length) return 0;
    const recentLocations = user.loginHistory
      .slice(-10)
      .map((l) => l.location)
      .filter(Boolean);
    const isKnown = recentLocations.includes(context.location);
    return isKnown ? 5 : -15;
  },
  transactionAmount: (user, context) => {
    if (!context.amount) return 0;
    // Placeholder: flag unusually high amounts
    if (context.amount > 10000) return -25;
    if (context.amount > 5000) return -10;
    return 5;
  },
};

const BASE_SCORE = 50;

const calculateTrustScore = (user, context = {}) => {
  let score = BASE_SCORE;
  const reasons = [];

  for (const [factorName, factorFn] of Object.entries(FACTORS)) {
    const adjustment = factorFn(user, context);
    score += adjustment;

    if (adjustment > 0) {
      reasons.push(getPositiveReason(factorName));
    } else if (adjustment < 0) {
      reasons.push(getNegativeReason(factorName, user, context));
    }
  }

  score = Math.max(0, Math.min(100, score));

  return {
    trustScore: score,
    reasons: reasons.filter(Boolean),
  };
};

const getPositiveReason = (factor) => {
  const map = {
    phoneVerified: 'Verified phone number',
    deviceRecognized: 'Known device',
    simSwap: 'No recent SIM swap',
    failedLoginAttempts: 'No failed login attempts',
    loginLocation: 'Login from familiar location',
    transactionAmount: 'Normal transaction amount',
  };
  return map[factor];
};

const getNegativeReason = (factor, user, context) => {
  const map = {
    phoneVerified: 'Phone number not verified',
    deviceRecognized: 'Unknown device',
    simSwap: 'SIM card changed recently',
    failedLoginAttempts: `${user.failedLoginAttempts} failed login attempts`,
    loginLocation: 'Login from unfamiliar location',
    transactionAmount: 'Transaction exceeds normal spending',
  };
  return map[factor];
};

const getRiskLevel = (trustScore) => {
  if (trustScore >= 80) return 'LOW';
  if (trustScore >= 60) return 'MEDIUM';
  if (trustScore >= 40) return 'HIGH';
  return 'CRITICAL';
};

const getStatus = (trustScore) => {
  if (trustScore >= 70) return 'SAFE';
  if (trustScore >= 40) return 'SUSPICIOUS';
  return 'FRAUD';
};

module.exports = {
  calculateTrustScore,
  getRiskLevel,
  getStatus,
  FACTORS,
};
