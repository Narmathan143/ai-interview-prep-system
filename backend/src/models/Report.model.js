const mongoose = require('mongoose');

const questionBreakdownSchema = new mongoose.Schema(
  {
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    answer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Answer',
      default: null,
    },
    questionOrder: { type: Number, required: true },
    prompt: { type: String, required: true },
    score: { type: Number, min: 0, max: 100, default: null },
    feedback: { type: String, default: '' },
  },
  { _id: false }
);

const reportSchema = new mongoose.Schema(
  {
    interview: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Interview',
      required: [true, 'Interview reference is required'],
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    overallScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    readinessLevel: {
      type: String,
      enum: ['needs_improvement', 'developing', 'interview_ready', 'strong_candidate'],
      required: true,
    },
    categoryScores: {
      technicalKnowledge: { type: Number, min: 0, max: 100, default: 0 },
      technicalAccuracy: { type: Number, min: 0, max: 100, default: 0 },
      relevance: { type: Number, min: 0, max: 100, default: 0 },
      clarity: { type: Number, min: 0, max: 100, default: 0 },
      communicationClarity: { type: Number, min: 0, max: 100, default: 0 },
      problemSolving: { type: Number, min: 0, max: 100, default: 0 },
      confidence: { type: Number, min: 0, max: 100, default: 0 },
    },
    voiceSummary: {
      averageDurationSec: { type: Number, min: 0, default: null },
      averageWordsPerMinute: { type: Number, min: 0, default: null },
      totalFillerWords: { type: Number, min: 0, default: null },
    },
    summary: {
      type: String,
      required: true,
      trim: true,
    },
    strengths: {
      type: [String],
      default: [],
    },
    weaknesses: {
      type: [String],
      default: [],
    },
    areasForImprovement: {
      type: [String],
      default: [],
    },
    suggestions: {
      type: [String],
      default: [],
    },
    recommendations: {
      type: [String],
      default: [],
    },
    questionBreakdown: {
      type: [questionBreakdownSchema],
      default: [],
    },
    questionsTotal: {
      type: Number,
      required: true,
      min: 0,
    },
    questionsAnswered: {
      type: Number,
      required: true,
      min: 0,
    },
    aiModel: {
      type: String,
      trim: true,
      default: null,
    },
    generatedAt: {
      type: Date,
      default: Date.now,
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

reportSchema.index({ user: 1, generatedAt: -1 });

module.exports = mongoose.model('Report', reportSchema);
