const mongoose = require('mongoose');

const SafetyAlertSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: ['ragging', 'violence', 'harassment', 'medical'],
    },
    description: {
      type: String,
      required: [true, 'Please provide an alert description'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Please specify the location of emergency'],
      trim: true,
    },
    status: {
      type: String,
      required: true,
      enum: ['active', 'acknowledged', 'resolved'],
      default: 'active',
    },
    acknowledgedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('SafetyAlert', SafetyAlertSchema);
