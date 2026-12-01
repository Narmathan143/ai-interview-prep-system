const express = require('express');
const interviewController = require('../controllers/interview.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const { aiUsageLimiter } = require('../middleware/aiRateLimit.middleware');
const { validateRequest } = require('../middleware/validate.middleware');
const {
  interviewIdParamValidation,
  startInterviewValidation,
  generateQuestionsValidation,
  submitAnswerValidation,
  evaluateAnswerValidation,
  evaluateInterviewValidation,
  historyQueryValidation,
} = require('../validators/interview.validator');

const router = express.Router();

// All interview routes require an authenticated student JWT
router.use(requireAuth);

// Start a new interview session
router.post('/start', startInterviewValidation, validateRequest, interviewController.startInterview);

// Paginated interview history (declared before /:interviewId)
router.get('/history', historyQueryValidation, validateRequest, interviewController.getInterviewHistory);

// Interview details (session + questions + answers + report)
router.get('/:interviewId', interviewIdParamValidation, validateRequest, interviewController.getInterviewDetails);

// Generate & fetch questions for an interview
router.post(
  '/:interviewId/questions/generate',
  aiUsageLimiter,
  generateQuestionsValidation,
  validateRequest,
  interviewController.generateQuestions
);
router.get(
  '/:interviewId/questions',
  interviewIdParamValidation,
  validateRequest,
  interviewController.getQuestions
);

// Submit answer (text or voice transcript + voice metrics)
router.post(
  '/:interviewId/answers',
  submitAnswerValidation,
  validateRequest,
  interviewController.submitAnswer
);

// Evaluate a single submitted answer
router.post(
  '/:interviewId/answers/:answerId/evaluate',
  aiUsageLimiter,
  evaluateAnswerValidation,
  validateRequest,
  interviewController.evaluateSingleAnswer
);

// Evaluate all answers in an interview and generate final report
router.post(
  '/:interviewId/evaluate',
  aiUsageLimiter,
  evaluateInterviewValidation,
  validateRequest,
  interviewController.evaluateInterview
);

module.exports = router;
