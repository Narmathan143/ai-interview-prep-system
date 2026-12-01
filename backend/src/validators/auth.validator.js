const { body } = require('express-validator');

const registerValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required.')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters.')
    .matches(/^(?=.*[A-Za-z])(?=.*\d).+$/)
    .withMessage('Password must include at least one letter and one number.'),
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
    .withMessage('Skills must be an array of at most 30 items.'),
  body('skills.*')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 60 })
    .withMessage('Each skill must be a non-empty string up to 60 characters.'),
  body('preferredMode')
    .optional()
    .isIn(['voice', 'text'])
    .withMessage('Preferred mode must be either voice or text.'),
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.'),
];

module.exports = {
  registerValidation,
  loginValidation,
};
