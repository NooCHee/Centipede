const nodemailer = require('nodemailer');

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;

  if (!process.env.SMTP_HOST) {
    return null;
  }

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return transporter;
};

const buildFraudAlertEmail = (user, alert) => {
  const reasonsList = alert.reasons?.length
    ? alert.reasons.map((r) => `  • ${r}`).join('\n')
    : '  • Suspicious activity detected';

  return {
    subject: `[Centipede] Fraud Alert — ${alert.riskLevel} Risk Detected`,
    text: [
      `Hello ${user.name},`,
      '',
      'Centipede has detected suspicious activity on your account.',
      '',
      `Risk Level: ${alert.riskLevel}`,
      `Trust Score: ${alert.trustScore}`,
      `Status: ${alert.status}`,
      '',
      'Reasons:',
      reasonsList,
      '',
      'If you did not authorize this activity, please contact support immediately.',
      '',
      '— Centipede Security',
    ].join('\n'),
    html: `
      <h2>Fraud Alert</h2>
      <p>Hello ${user.name},</p>
      <p>Centipede has detected suspicious activity on your account.</p>
      <ul>
        <li><strong>Risk Level:</strong> ${alert.riskLevel}</li>
        <li><strong>Trust Score:</strong> ${alert.trustScore}</li>
        <li><strong>Status:</strong> ${alert.status}</li>
      </ul>
      <p><strong>Reasons:</strong></p>
      <ul>
        ${(alert.reasons || []).map((r) => `<li>${r}</li>`).join('')}
      </ul>
      <p>If you did not authorize this activity, please contact support immediately.</p>
    `,
  };
};

const sendEmail = async ({ to, subject, text, html }) => {
  const mailTransporter = getTransporter();

  if (!mailTransporter) {
    console.log('[emailService] SMTP not configured — logging email instead:');
    console.log(`  To: ${to}`);
    console.log(`  Subject: ${subject}`);
    console.log(`  Body:\n${text}`);
    return { sent: false, mode: 'console' };
  }

  const info = await mailTransporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    html,
  });

  return { sent: true, messageId: info.messageId };
};

const sendFraudAlertEmail = async (user, alert) => {
  const { subject, text, html } = buildFraudAlertEmail(user, alert);

  return sendEmail({
    to: user.email,
    subject,
    text,
    html,
  });
};

module.exports = {
  sendEmail,
  sendFraudAlertEmail,
  buildFraudAlertEmail,
};
