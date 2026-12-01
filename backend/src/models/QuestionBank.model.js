const mongoose = require('mongoose');
const { ALLOWED_CATEGORIES } = require('../config/questionBanks/questionBuilder');

const questionBankSchema = new mongoose.Schema(
  {
    roleSlug: {
      type: String,
      required: [true, 'Job role slug is required'],
      trim: true,
      lowercase: true,
      index: true,
    },
    category: {
      type: String,
      enum: ALLOWED_CATEGORIES,
      required: [true, 'Question category is required'],
      index: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: [true, 'Question difficulty is required'],
      index: true,
    },
    topic: {
      type: String,
      required: [true, 'Topic is required'],
      trim: true,
      maxlength: 120,
    },
    prompt: {
      type: String,
      required: [true, 'Question prompt is required'],
      trim: true,
      maxlength: 2000,
    },
    promptHash: {
      type: String,
      required: [true, 'Prompt hash is required'],
      unique: true,
      index: true,
    },
    expectedKeyPoints: {
      type: [String],
      default: [],
    },
    keywords: {
      type: [String],
      default: [],
    },
    suggestedTimeLimitSec: {
      type: Number,
      min: 30,
      max: 600,
      default: 120,
    },
    sampleAnswer: {
      type: String,
      trim: true,
      default: '',
    },
    experienceTag: {
      type: String,
      enum: ['fresher', 'experienced', 'all'],
      default: 'all',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: 'question_bank',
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

questionBankSchema.index({ roleSlug: 1, category: 1, difficulty: 1 });
questionBankSchema.index({ roleSlug: 1, isActive: 1 });
questionBankSchema.index({ roleSlug: 1, prompt: 1 }, { unique: true });

module.exports = mongoose.model('QuestionBank', questionBankSchema);
