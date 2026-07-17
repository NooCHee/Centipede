const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    transaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Transaction',
    },
    type: {
      type: String,
      enum: ['LOGIN', 'TRANSACTION', 'SIM_SWAP', 'DEVICE', 'GENERAL'],
      required: true,
    },
    status: {
      type: String,
      enum: ['FRAUD', 'SUSPICIOUS', 'SAFE'],
      required: true,
    },
    riskLevel: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      required: true,
    },
    trustScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    reasons: {
      type: [String],
      default: [],
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
    },
    resolved: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Alert', alertSchema);
