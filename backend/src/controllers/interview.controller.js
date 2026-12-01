const interviewService = require('../services/interview.service');

const startInterview = async (req, res, next) => {
  try {
    const clientPlatformHeader = req.headers['x-client-platform'];
    const interview = await interviewService.startInterview(req.user, req.body, clientPlatformHeader);
    return res.status(201).json({
      success: true,
      message: 'Interview session started.',
      data: { interview },
    });
  } catch (err) {
    return next(err);
  }
};

const generateQuestions = async (req, res, next) => {
  try {
    const result = await interviewService.generateQuestionsForInterview(
      req.user,
      req.params.interviewId,
      req.body
    );
    return res.status(201).json({
      success: true,
      message: 'Interview questions generated successfully.',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
};

const getQuestions = async (req, res, next) => {
  try {
    const result = await interviewService.getQuestionsForInterview(req.user._id, req.params.interviewId);
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    return next(err);
  }
};

const submitAnswer = async (req, res, next) => {
  try {
    const answer = await interviewService.submitAnswer(req.user._id, req.params.interviewId, req.body);
    return res.status(201).json({
      success: true,
      message: 'Answer submitted successfully.',
      data: { answer },
    });
  } catch (err) {
    return next(err);
  }
};

const evaluateSingleAnswer = async (req, res, next) => {
  try {
    const result = await interviewService.evaluateSingleAnswer(
      req.user._id,
      req.params.interviewId,
      req.params.answerId,
      { engine: req.body?.engine || 'local' }
    );
    return res.status(200).json({
      success: true,
      message: 'Answer evaluated successfully.',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
};

const evaluateInterview = async (req, res, next) => {
  try {
    const result = await interviewService.evaluateInterview(
      req.user._id,
      req.params.interviewId,
      { engine: req.body?.engine || 'local' }
    );
    return res.status(200).json({
      success: true,
      message: 'Interview evaluated and report generated successfully.',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
};

const getInterviewHistory = async (req, res, next) => {
  try {
    const result = await interviewService.getInterviewHistory(req.user._id, req.query);
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    return next(err);
  }
};

const getInterviewDetails = async (req, res, next) => {
  try {
    const result = await interviewService.getInterviewDetails(req.user._id, req.params.interviewId);
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  startInterview,
  generateQuestions,
  getQuestions,
  submitAnswer,
  evaluateSingleAnswer,
  evaluateInterview,
  getInterviewHistory,
  getInterviewDetails,
};
