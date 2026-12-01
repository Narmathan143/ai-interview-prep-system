const { body, param, query } = require('express-validator');
const { ALLOWED_VOICES, FORMAT_CONTENT_TYPES, MAX_TTS_CHARS } = require('../services/textToSpeech.service');

const voiceList = Array.from(ALLOWED_VOICES);
const formatList = Object.keys(FORMAT_CONTENT_TYPES);

const transcribeValidation = [
  body('language')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 2, max: 10 })
    .withMessage('language must be a valid ISO language code (e.g., "en").'),
  body('durationSec')
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage('durationSec must be a non-negative number.'),
];

const speakTextValidation = [
  body('text')
    .trim()
    .notEmpty()
    .withMessage('text is required.')
    .isLength({ min: 1, max: MAX_TTS_CHARS })
    .withMessage(`text cannot exceed ${MAX_TTS_CHARS} characters.`),
  body('voice')
    .optional()
    .isIn(voiceList)
    .withMessage(`voice must be one of: ${voiceList.join(', ')}.`),
  body('format')
    .optional()
    .isIn(formatList)
    .withMessage(`format must be one of: ${formatList.join(', ')}.`),
  body('speed')
    .optional()
    .isFloat({ min: 0.25, max: 4.0 })
    .withMessage('speed must be a number between 0.25 and 4.0.'),
];

const speakQuestionValidation = [
  param('questionId').isMongoId().withMessage('Invalid questionId format.'),
  query('voice')
    .optional()
    .isIn(voiceList)
    .withMessage(`voice must be one of: ${voiceList.join(', ')}.`),
  query('format')
    .optional()
    .isIn(formatList)
    .withMessage(`format must be one of: ${formatList.join(', ')}.`),
  query('speed')
    .optional()
    .isFloat({ min: 0.25, max: 4.0 })
    .withMessage('speed must be a number between 0.25 and 4.0.'),
];

module.exports = {
  transcribeValidation,
  speakTextValidation,
  speakQuestionValidation,
};
