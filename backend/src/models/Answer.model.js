const mongoose = require('mongoose');

const voiceMetadataSchema = new mongoose.Schema(
  {
    audioUrl: { type: String, trim: true, default: null },
    durationSec: { type: Number, min: 0, default: null },
    wordsPerMinute: { type: Number, min: 0, default: null },
    fillerWordCount: { type: Number, min: 0, default: null },
    pauseCount: { type: Number, min: 0, default: null },
    transcriptionConfidence: { type: Number, min: 0, max: 1, default: null },
  },
  { _id: false }
);

const answerEvaluationSchema = new mongoose.Schema(
  {
    isEvaluated: { type: Boolean, default: false },
    overallScore: { type: Number, min: 0, max: 100, default: null },
    technicalKnowledge: { type: Number, min: 0, max: 100, default: null },
    technicalAccuracy: { type: Number, min: 0, max: 100, default: null },
    relevance: { type: Number, min: 0, max: 100, default: null },
    clarity: { type: Number, min: 0, max: 100, default: null },
    communicationClarity: { type: Number, min: 0, max: 100, default: null },
    problemSolving: { type: Number, min: 0, max: 100, default: null },
    confidenceScore: { type: Number, min: 0, max: 100, default: null },
    feedback: { type: String, trim: true, default: '' },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    matchedKeywords: { type: [String], default: [] },
    missingKeywords: { type: [String], default: [] },
    suggestions: { type: [String], default: [] },
    improvements: { type: [String], default: [] },
    improvedAnswer: { type: String, trim: true, default: '' },
    idealAnswerSummary: { type: String, trim: true, default: '' },
    evaluatedAt: { type: Date, default: null },
    aiModel: { type: String, trim: true, default: null },
  },
  { _id: false }
);

const answerSchema = new mongoose.Schema(
  {
    interview: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Interview',
      required: [true, 'Interview reference is required'],
      index: true,
    },
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: [true, 'Question reference is required'],
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    answerText: {
      type: String,
      required: [true, 'Answer text or transcript is required'],
      trim: true,
      minlength: [1, 'Answer cannot be empty'],
      maxlength: [10000, 'Answer cannot exceed 10000 characters'],
    },
    inputMode: {
      type: String,
      enum: ['voice', 'text'],
      default: 'voice',
    },
    voiceMetadata: {
      type: voiceMetadataSchema,
      default: () => ({}),
    },
    responseTimeSec: {
      type: Number,
      min: 0,
      default: null,
    },
    evaluation: {
      type: answerEvaluationSchema,
      default: () => ({}),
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

answerSchema.index({ interview: 1, question: 1 }, { unique: true });

module.exports = mongoose.model('Answer', answerSchema);
