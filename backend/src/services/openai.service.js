const openaiClient = require('./openaiClient.service');
const aiQuestionService = require('./aiQuestion.service');
const aiEvaluationService = require('./aiEvaluation.service');
const speechToTextService = require('./speechToText.service');
const textToSpeechService = require('./textToSpeech.service');

module.exports = {
  isConfigured: openaiClient.isConfigured,
  getConfigSummary: openaiClient.getConfigSummary,
  generateInterviewQuestions: aiQuestionService.generateInterviewQuestions,
  validateGeneratedQuestionsResponse: aiQuestionService.validateGeneratedQuestionsResponse,
  evaluateAnswer: aiEvaluationService.evaluateAnswer,
  validateEvaluationResponse: aiEvaluationService.validateEvaluationResponse,
  generateInterviewReportSummary: aiEvaluationService.generateInterviewReportSummary,
  validateReportSummaryResponse: aiEvaluationService.validateReportSummaryResponse,
  transcribeAudioBuffer: speechToTextService.transcribeAudioBuffer,
  transcribeAudioStream: speechToTextService.transcribeAudioStream,
  synthesizeSpeech: textToSpeechService.synthesizeSpeech,
};
