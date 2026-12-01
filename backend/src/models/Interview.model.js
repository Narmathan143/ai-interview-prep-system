const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    jobRoleSlug: {
      type: String,
      required: [true, 'Job role slug is required'],
      trim: true,
      lowercase: true,
      index: true,
    },
    jobRoleTitle: {
      type: String,
      required: [true, 'Job role title is required'],
      trim: true,
      maxlength: 120,
    },
    interviewType: {
      type: String,
      enum: ['technical', 'behavioral', 'mixed', 'hr'],
      default: 'mixed',
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    mode: {
      type: String,
      enum: ['voice', 'text'],
      default: 'voice',
    },
    clientPlatform: {
      type: String,
      enum: ['web', 'android', 'unknown'],
      default: 'unknown',
    },
    totalQuestions: {
      type: Number,
      min: [1, 'Interview must have at least 1 question'],
      max: [100, 'Interview cannot exceed 100 questions'],
      default: 5,
    },
    customSkills: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['created', 'in_progress', 'completed', 'abandoned'],
      default: 'in_progress',
      index: true,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    report: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Report',
      default: null,
    },
    overallScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

interviewSchema.virtual('questions', {
  ref: 'Question',
  localField: '_id',
  foreignField: 'interview',
});

interviewSchema.virtual('answers', {
  ref: 'Answer',
  localField: '_id',
  foreignField: 'interview',
});

interviewSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Interview', interviewSchema);
