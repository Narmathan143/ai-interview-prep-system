const Interview = require('../models/Interview.model');
const Report = require('../models/Report.model');

const getProfile = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [totalInterviews, completedInterviews, recentReports] = await Promise.all([
      Interview.countDocuments({ user: userId }),
      Interview.countDocuments({ user: userId, status: 'completed' }),
      Report.find({ user: userId }).sort({ generatedAt: -1 }).limit(5).select('overallScore generatedAt'),
    ]);

    const averageScore =
      recentReports.length > 0
        ? Math.round(
            recentReports.reduce((sum, item) => sum + item.overallScore, 0) / recentReports.length
          )
        : null;

    return res.status(200).json({
      success: true,
      data: {
        user: req.user.toJSON(),
        stats: {
          totalInterviews,
          completedInterviews,
          recentAverageScore: averageScore,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'fullName',
      'targetRole',
      'experienceLevel',
      'skills',
      'education',
      'phone',
      'bio',
      'preferredMode',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === 'education' && typeof req.body.education === 'object' && req.body.education !== null) {
          req.user.education = {
            ...req.user.education.toObject(),
            ...req.body.education,
          };
        } else {
          req.user[field] = req.body[field];
        }
      }
    });

    await req.user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: {
        user: req.user.toJSON(),
      },
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
