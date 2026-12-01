const express = require('express');
const voiceController = require('../controllers/voice.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const { aiUsageLimiter } = require('../middleware/aiRateLimit.middleware');
const { audioUploadMiddleware } = require('../middleware/upload.middleware');
const { validateRequest } = require('../middleware/validate.middleware');
const {
  transcribeValidation,
  speakTextValidation,
  speakQuestionValidation,
} = require('../validators/voice.validator');

const router = express.Router();

// All voice endpoints require a valid student JWT
router.use(requireAuth);

// Inspect voice capabilities and supported formats/voices
router.get('/status', voiceController.getVoiceStatus);

// Speech-to-Text: transcribe recorded audio upload (multipart field "audio")
router.post(
  '/transcribe',
  aiUsageLimiter,
  audioUploadMiddleware,
  transcribeValidation,
  validateRequest,
  voiceController.transcribeAudio
);

// Text-to-Speech: convert custom interviewer prompt text to audio
router.post(
  '/speak',
  aiUsageLimiter,
  speakTextValidation,
  validateRequest,
  voiceController.speakText
);

// Text-to-Speech: speak a persisted interview question directly
router.get(
  '/questions/:questionId/audio',
  aiUsageLimiter,
  speakQuestionValidation,
  validateRequest,
  voiceController.speakQuestion
);

module.exports = router;
