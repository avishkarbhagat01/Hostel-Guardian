const mongoose = require('mongoose');

const CommentSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    message: {
      type: String,
      required: [true, 'Please provide comment content'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const ComplaintSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Please provide a complaint title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide a detailed description'],
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'ragging',
        'bullying',
        'smoking',
        'alcohol',
        'drugs',
        'noise',
        'mess',
        'electrical',
        'water',
        'security',
        'damage',
      ],
    },
    severity: {
      type: String,
      required: true,
      enum: ['low', 'medium', 'high'],
    },
    status: {
      type: String,
      required: true,
      enum: ['submitted', 'under-review', 'assigned', 'action-taken', 'closed'],
      default: 'submitted',
    },
    isAnonymous: {
      type: Boolean,
      default: false,
    },
    photoEvidence: {
      type: String, // local uploads file pathway
    },
    videoEvidence: {
      type: String, // local uploads file pathway
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    comments: [CommentSchema],
    resolvedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Complaint', ComplaintSchema);
