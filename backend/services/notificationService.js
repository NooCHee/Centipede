const socketService = require('./socketService');
const emailService = require('./emailService');

const createNotificationService = (deps = {}) => {
  const {
    socket = socketService,
    email = emailService,
  } = deps;

  const buildAlertPayload = (user, alert) => ({
    alertId: alert._id,
    userId: user._id,
    type: alert.type,
    status: alert.status,
    riskLevel: alert.riskLevel,
    trustScore: alert.trustScore,
    reasons: alert.reasons,
    transactionId: alert.transaction,
    metadata: alert.metadata,
    createdAt: alert.createdAt,
  });

  const sendFraudAlert = async ({ user, alert }) => {
    const payload = buildAlertPayload(user, alert);

    const results = await Promise.allSettled([
      Promise.resolve(socket.emitToUser(user._id.toString(), 'fraud:alert', payload)),
      email.sendFraudAlertEmail(user, alert),
    ]);

    const [socketResult, emailResult] = results;

    return {
      socket: socketResult.status === 'fulfilled'
        ? { delivered: socketResult.value !== false }
        : { delivered: false, error: socketResult.reason?.message },
      email: emailResult.status === 'fulfilled'
        ? emailResult.value
        : { sent: false, error: emailResult.reason?.message },
    };
  };

  return {
    sendFraudAlert,
    buildAlertPayload,
  };
};

const notificationService = createNotificationService();

module.exports = {
  createNotificationService,
  sendFraudAlert: notificationService.sendFraudAlert,
  buildAlertPayload: notificationService.buildAlertPayload,
};
