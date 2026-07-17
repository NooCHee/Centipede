const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: 0,
    },
    currency: {
      type: String,
      default: 'USD',
      uppercase: true,
    },
    type: {
      type: String,
      enum: ['debit', 'credit', 'transfer'],
      default: 'debit',
    },
    description: {
      type: String,
      trim: true,
    },
    deviceId: {
      type: String,
    },
    location: {
      type: String,
    },
    ipAddress: {
      type: String,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'flagged', 'blocked'],
      default: 'pending',
    },
    trustScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    riskLevel: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    },
    fraudReasons: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
