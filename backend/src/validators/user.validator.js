const { body } = require('express-validator');

const updateProfileValidation = [
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters.'),
  body('targetRole')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Target role cannot exceed 100 characters.'),
  body('experienceLevel')
    .optional()
    .isIn(['fresher', 'intern', 'junior', 'mid', 'senior'])
    .withMessage('Invalid experience level.'),
  body('skills')
    .optional()
    .isArray({ max: 30 })
    .withMessage('Skills must be an array of up to 30 items.'),
  body('skills.*')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 60 })
    .withMessage('Each skill must be a non-empty string up to 60 characters.'),
  body('education.degree').optional().isString().trim().isLength({ max: 120 }),
  body('education.institution').optional().isString().trim().isLength({ max: 160 }),
  body('education.graduationYear')
    .optional({ nullable: true })
    .isInt({ min: 1980, max: 2100 })
    .withMessage('Graduation year must be a valid year.'),
  body('phone')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 25 })
    .withMessage('Phone number cannot exceed 25 characters.'),
  body('bio')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Bio cannot exceed 500 characters.'),
  body('preferredMode')
    .optional()
    .isIn(['voice', 'text'])
    .withMessage('Preferred mode must be either voice or text.'),
];

module.exports = {
  updateProfileValidation,
};
