const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 12;

const educationSchema = new mongoose.Schema(
  {
    degree: { type: String, trim: true, maxlength: 120, default: '' },
    institution: { type: String, trim: true, maxlength: 160, default: '' },
    graduationYear: { type: Number, min: 1980, max: 2100, default: null },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
      index: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    targetRole: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'full-stack-developer',
    },
    experienceLevel: {
      type: String,
      enum: ['fresher', 'intern', 'junior', 'mid', 'senior'],
      default: 'fresher',
    },
    skills: {
      type: [String],
      default: [],
    },
    education: {
      type: educationSchema,
      default: () => ({}),
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 25,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    preferredMode: {
      type: String,
      enum: ['voice', 'text'],
      default: 'voice',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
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
        delete ret.password;
        return ret;
      },
    },
  }
);

userSchema.virtual('interviews', {
  ref: 'Interview',
  localField: '_id',
  foreignField: 'user',
});

userSchema.virtual('reports', {
  ref: 'Report',
  localField: '_id',
  foreignField: 'user',
});

userSchema.pre('save', async function hashPasswordIfModified() {
  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(SALT_ROUNDS);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  if (!this.password) {
    return false;
  }
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
