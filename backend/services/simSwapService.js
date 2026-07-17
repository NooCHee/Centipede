/**
 * SIM swap detection service.
 * In production this would integrate with a carrier/telecom API.
 * For hackathon purposes, uses stored user flags and simulated checks.
 */

const checkSimSwap = async (user) => {
  if (user.simSwapDetected) {
    const daysSinceSwap = user.simSwapDetectedAt
      ? (Date.now() - user.simSwapDetectedAt.getTime()) / (1000 * 60 * 60 * 24)
      : 0;

    return {
      simSwapDetected: true,
      daysSinceSwap: Math.floor(daysSinceSwap),
      risk: daysSinceSwap < 7 ? 'HIGH' : 'MEDIUM',
      message:
        daysSinceSwap < 7
          ? 'SIM card changed within the last 7 days'
          : 'SIM card was changed recently',
    };
  }

  return {
    simSwapDetected: false,
    daysSinceSwap: null,
    risk: 'LOW',
    message: 'No SIM swap detected',
  };
};

const markSimSwap = async (user) => {
  user.simSwapDetected = true;
  user.simSwapDetectedAt = new Date();
  await user.save();

  return {
    simSwapDetected: true,
    detectedAt: user.simSwapDetectedAt,
  };
};

module.exports = {
  checkSimSwap,
  markSimSwap,
};
