const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    interview: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Interview',
      required: [true, 'Interview reference is required'],
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    order: {
      type: Number,
      required: [true, 'Question order is required'],
      min: 1,
    },
    prompt: {
      type: String,
      required: [true, 'Question prompt is required'],
      trim: true,
      maxlength: 2000,
    },
    category: {
      type: String,
      enum: [
        'technical',
        'programming_practical',
        'hr',
        'behavioral',
        'logical_problem_solving',
        'scenario_based',
        'system_design',
        'problem_solving',
        'general',
      ],
      default: 'technical',
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    topic: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    expectedKeyPoints: {
      type: [String],
      default: [],
    },
    suggestedTimeLimitSec: {
      type: Number,
      min: 30,
      max: 600,
      default: 120,
    },
    aiModel: {
      type: String,
      trim: true,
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

questionSchema.virtual('answer', {
  ref: 'Answer',
  localField: '_id',
  foreignField: 'question',
  justOne: true,
});

questionSchema.index({ interview: 1, order: 1 }, { unique: true });

module.exports = mongoose.model('Question', questionSchema);
