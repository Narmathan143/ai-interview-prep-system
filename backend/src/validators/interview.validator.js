const { body, param, query } = require('express-validator');

const interviewIdParamValidation = [
  param('interviewId').isMongoId().withMessage('Invalid interview ID format.'),
];

const reportIdParamValidation = [
  param('reportId').isMongoId().withMessage('Invalid report ID format.'),
];

const startInterviewValidation = [
  body('jobRoleSlug')
    .trim()
    .notEmpty()
    .withMessage('jobRoleSlug is required.')
    .isString()
    .isLength({ min: 2, max: 100 }),
  body('interviewType')
    .optional()
    .isIn(['technical', 'behavioral', 'mixed', 'hr'])
    .withMessage('interviewType must be technical, behavioral, mixed, or hr.'),
  body('difficulty')
    .optional()
    .isIn(['easy', 'medium', 'hard'])
    .withMessage('difficulty must be easy, medium, or hard.'),
  body('mode')
    .optional()
    .isIn(['voice', 'text'])
    .withMessage('mode must be voice or text.'),
  body('clientPlatform')
    .optional()
    .isIn(['web', 'android', 'unknown'])
    .withMessage('clientPlatform must be web, android, or unknown.'),
  body('totalQuestions')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('totalQuestions must be an integer between 1 and 100.'),
  body('customSkills')
    .optional()
    .isArray({ max: 20 })
    .withMessage('customSkills must be an array of at most 20 skills.'),
  body('customSkills.*')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 60 }),
];

const generateQuestionsValidation = [
  ...interviewIdParamValidation,
  body('count')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('count must be an integer between 1 and 100.'),
  body('regenerate')
    .optional()
    .isBoolean()
    .withMessage('regenerate must be a boolean.'),
  body('engine')
    .optional()
    .isIn(['local', 'openai'])
    .withMessage('engine must be either local or openai.'),
];

const submitAnswerValidation = [
  ...interviewIdParamValidation,
  body('questionId').isMongoId().withMessage('Valid questionId is required.'),
  body('answerText')
    .trim()
    .notEmpty()
    .withMessage('answerText is required.')
    .isLength({ min: 1, max: 10000 })
    .withMessage('answerText must be between 1 and 10000 characters.'),
  body('inputMode')
    .optional()
    .isIn(['voice', 'text'])
    .withMessage('inputMode must be voice or text.'),
  body('responseTimeSec')
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage('responseTimeSec must be a non-negative number.'),
  body('voiceMetadata').optional().isObject().withMessage('voiceMetadata must be an object.'),
  body('voiceMetadata.audioUrl').optional({ nullable: true }).isString().trim(),
  body('voiceMetadata.durationSec').optional({ nullable: true }).isFloat({ min: 0 }),
  body('voiceMetadata.wordsPerMinute').optional({ nullable: true }).isFloat({ min: 0 }),
  body('voiceMetadata.fillerWordCount').optional({ nullable: true }).isInt({ min: 0 }),
  body('voiceMetadata.pauseCount').optional({ nullable: true }).isInt({ min: 0 }),
  body('voiceMetadata.transcriptionConfidence')
    .optional({ nullable: true })
    .isFloat({ min: 0, max: 1 }),
];

const evaluateAnswerValidation = [
  ...interviewIdParamValidation,
  param('answerId').isMongoId().withMessage('Invalid answer ID format.'),
  body('engine')
    .optional()
    .isIn(['local', 'openai'])
    .withMessage('engine must be either local or openai.'),
];

const evaluateInterviewValidation = [
  ...interviewIdParamValidation,
  body('engine')
    .optional()
    .isIn(['local', 'openai'])
    .withMessage('engine must be either local or openai.'),
];

const historyQueryValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer.'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('limit must be between 1 and 50.'),
  query('status')
    .optional()
    .isIn(['created', 'in_progress', 'completed', 'abandoned'])
    .withMessage('Invalid status filter.'),
  query('jobRoleSlug').optional().isString().trim(),
];

module.exports = {
  interviewIdParamValidation,
  reportIdParamValidation,
  startInterviewValidation,
  generateQuestionsValidation,
  submitAnswerValidation,
  evaluateAnswerValidation,
  evaluateInterviewValidation,
  historyQueryValidation,
};
