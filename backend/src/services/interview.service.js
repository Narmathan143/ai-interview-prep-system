const Interview = require('../models/Interview.model');
const Question = require('../models/Question.model');
const Answer = require('../models/Answer.model');
const Report = require('../models/Report.model');
const { getJobRoleBySlug } = require('../config/jobRoles');
const questionBankSeedService = require('./questionBankSeed.service');
const aiQuestionService = require('./aiQuestion.service');
const aiEvaluationService = require('./aiEvaluation.service');
const localEvaluationService = require('./localEvaluation.service');
const ApiError = require('../utils/apiError');

const deriveReadinessLevel = (score) => {
  if (score >= 85) return 'strong_candidate';
  if (score >= 70) return 'interview_ready';
  if (score >= 50) return 'developing';
  return 'needs_improvement';
};

const averageOrNull = (values) => {
  const valid = values.filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (valid.length === 0) return null;
  return Math.round((valid.reduce((sum, v) => sum + v, 0) / valid.length) * 100) / 100;
};

const findOwnedInterview = async (userId, interviewId) => {
  const interview = await Interview.findOne({ _id: interviewId, user: userId });
  if (!interview) {
    throw new ApiError(404, 'Interview session not found.', 'INTERVIEW_NOT_FOUND');
  }
  return interview;
};

const toPersistenceEvaluation = (validated) => ({
  isEvaluated: true,
  overallScore: validated.overallScore,
  technicalKnowledge: validated.technicalKnowledge,
  technicalAccuracy: validated.technicalAccuracy,
  relevance: validated.relevance,
  clarity: validated.clarity,
  communicationClarity: validated.communicationClarity,
  problemSolving: validated.problemSolving,
  confidenceScore: validated.confidenceScore,
  feedback: validated.feedback,
  strengths: validated.strengths,
  weaknesses: validated.weaknesses,
  matchedKeywords: validated.matchedKeywords || [],
  missingKeywords: validated.missingKeywords || [],
  suggestions: validated.suggestions,
  improvements: validated.improvements,
  improvedAnswer: validated.improvedAnswer,
  idealAnswerSummary: validated.idealAnswerSummary,
  evaluatedAt: validated.evaluatedAt,
  aiModel: validated.aiModel,
});

const startInterview = async (user, payload, clientPlatformHeader) => {
  const roleConfig = getJobRoleBySlug(payload.jobRoleSlug);
  if (!roleConfig) {
    throw new ApiError(
      400,
      `Unsupported job role "${payload.jobRoleSlug}". Fetch available roles from GET /api/job-roles.`,
      'INVALID_JOB_ROLE'
    );
  }

  const normalizedPlatform = ['web', 'android'].includes(String(clientPlatformHeader || '').toLowerCase())
    ? String(clientPlatformHeader).toLowerCase()
    : 'unknown';

  const interview = await Interview.create({
    user: user._id,
    jobRoleSlug: roleConfig.slug,
    jobRoleTitle: roleConfig.title,
    interviewType: payload.interviewType || 'mixed',
    difficulty: payload.difficulty || 'medium',
    mode: payload.mode || user.preferredMode || 'voice',
    clientPlatform: payload.clientPlatform || normalizedPlatform,
    totalQuestions: payload.totalQuestions || roleConfig.recommendedQuestionCount || 5,
    customSkills:
      Array.isArray(payload.customSkills) && payload.customSkills.length > 0
        ? payload.customSkills
        : roleConfig.skills,
    status: 'in_progress',
    startedAt: new Date(),
  });

  return interview.toJSON();
};

const generateQuestionsForInterview = async (
  user,
  interviewId,
  { count, regenerate = false, engine = 'local' } = {}
) => {
  const interview = await findOwnedInterview(user._id, interviewId);

  if (interview.status === 'completed') {
    throw new ApiError(409, 'Cannot generate questions for a completed interview.', 'INTERVIEW_ALREADY_COMPLETED');
  }

  const existingQuestions = await Question.find({ interview: interview._id }).sort({ order: 1 });

  if (existingQuestions.length > 0 && !regenerate) {
    throw new ApiError(
      409,
      'Questions have already been generated for this interview. Pass regenerate: true before answering if you want a fresh set.',
      'QUESTIONS_ALREADY_GENERATED'
    );
  }

  if (existingQuestions.length > 0 && regenerate) {
    const existingAnswerCount = await Answer.countDocuments({ interview: interview._id });
    if (existingAnswerCount > 0) {
      throw new ApiError(
        409,
        'Cannot regenerate questions after answers have already been submitted.',
        'ANSWERS_ALREADY_SUBMITTED'
      );
    }
  }

  const targetCount = count || interview.totalQuestions || 5;

  const { questions: generated } =
    engine === 'openai'
      ? await aiQuestionService.generateInterviewQuestions({
          jobRoleTitle: interview.jobRoleTitle,
          interviewType: interview.interviewType,
          difficulty: interview.difficulty,
          count: targetCount,
          skills: interview.customSkills,
          experienceLevel: user.experienceLevel || 'fresher',
        })
      : await questionBankSeedService.selectQuestionsForUser({
          userId: user._id,
          interviewId: interview._id,
          jobRoleSlug: interview.jobRoleSlug,
          difficulty: interview.difficulty,
          interviewType: interview.interviewType,
          count: targetCount,
        });

  if (existingQuestions.length > 0 && regenerate) {
    await Question.deleteMany({ interview: interview._id });
  }

  const docsToInsert = generated.map((item) => ({
    ...item,
    interview: interview._id,
    user: user._id,
  }));

  const savedQuestions = await Question.insertMany(docsToInsert);

  if (interview.totalQuestions !== savedQuestions.length) {
    interview.totalQuestions = savedQuestions.length;
    await interview.save();
  }

  return {
    interviewId: interview._id.toString(),
    engine: engine === 'openai' ? 'openai' : 'local',
    questions: savedQuestions.map((q) => q.toJSON()),
  };
};

const getQuestionsForInterview = async (userId, interviewId) => {
  const interview = await findOwnedInterview(userId, interviewId);
  const questions = await Question.find({ interview: interview._id }).sort({ order: 1 });
  return {
    interviewId: interview._id.toString(),
    questions: questions.map((q) => q.toJSON()),
  };
};

const submitAnswer = async (userId, interviewId, payload) => {
  const interview = await findOwnedInterview(userId, interviewId);

  if (interview.status === 'completed') {
    throw new ApiError(409, 'Cannot submit answers to a completed interview.', 'INTERVIEW_ALREADY_COMPLETED');
  }

  const question = await Question.findOne({ _id: payload.questionId, interview: interview._id });
  if (!question) {
    throw new ApiError(404, 'Question not found for this interview session.', 'QUESTION_NOT_FOUND');
  }

  const answer = await Answer.findOneAndUpdate(
    { interview: interview._id, question: question._id },
    {
      $set: {
        user: userId,
        answerText: payload.answerText,
        inputMode: payload.inputMode || interview.mode || 'voice',
        voiceMetadata: payload.voiceMetadata || {},
        responseTimeSec: payload.responseTimeSec ?? null,
        evaluation: {
          isEvaluated: false,
          overallScore: null,
          technicalKnowledge: null,
          technicalAccuracy: null,
          relevance: null,
          clarity: null,
          communicationClarity: null,
          problemSolving: null,
          confidenceScore: null,
          feedback: '',
          strengths: [],
          weaknesses: [],
          suggestions: [],
          improvements: [],
          improvedAnswer: '',
          idealAnswerSummary: '',
          evaluatedAt: null,
          aiModel: null,
        },
      },
    },
    {
      returnDocument: 'after',
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );

  return answer.toJSON();
};

const evaluateSingleAnswer = async (userId, interviewId, answerId, { engine = 'local' } = {}) => {
  const interview = await findOwnedInterview(userId, interviewId);
  const answer = await Answer.findOne({ _id: answerId, interview: interview._id, user: userId });

  if (!answer) {
    throw new ApiError(404, 'Answer not found for this interview.', 'ANSWER_NOT_FOUND');
  }

  const question = await Question.findById(answer.question);
  if (!question) {
    throw new ApiError(404, 'Associated question not found.', 'QUESTION_NOT_FOUND');
  }

  const evalInput = {
    jobRoleTitle: interview.jobRoleTitle,
    difficulty: question.difficulty || interview.difficulty,
    questionPrompt: question.prompt,
    expectedKeyPoints: question.expectedKeyPoints,
    answerText: answer.answerText,
    inputMode: answer.inputMode,
    voiceMetadata: answer.voiceMetadata,
  };

  const validated =
    engine === 'openai'
      ? await aiEvaluationService.evaluateAnswer(evalInput)
      : localEvaluationService.evaluateAnswer(evalInput);

  answer.evaluation = toPersistenceEvaluation(validated);
  await answer.save();

  return {
    engine: engine === 'openai' ? 'openai' : 'local',
    answer: answer.toJSON(),
    evaluation: {
      scores: validated.scores,
      feedback: validated.feedback,
      strengths: validated.strengths,
      weaknesses: validated.weaknesses,
      matchedKeywords: validated.matchedKeywords || [],
      missingKeywords: validated.missingKeywords || [],
      suggestions: validated.suggestions,
      improvedAnswer: validated.improvedAnswer,
    },
  };
};

const evaluateInterview = async (userId, interviewId, { engine = 'local' } = {}) => {
  const interview = await findOwnedInterview(userId, interviewId);
  const questions = await Question.find({ interview: interview._id }).sort({ order: 1 });

  if (questions.length === 0) {
    throw new ApiError(
      400,
      'No questions found for this interview. Generate questions before evaluating.',
      'NO_QUESTIONS_FOUND'
    );
  }

  const answers = await Answer.find({ interview: interview._id, user: userId });
  if (answers.length === 0) {
    throw new ApiError(
      400,
      'No answers have been submitted for this interview yet.',
      'NO_ANSWERS_SUBMITTED'
    );
  }

  const questionById = new Map(questions.map((q) => [q._id.toString(), q]));

  for (const answer of answers) {
    if (!answer.evaluation || !answer.evaluation.isEvaluated) {
      const question = questionById.get(answer.question.toString());
      if (!question) continue;

      const evalInput = {
        jobRoleTitle: interview.jobRoleTitle,
        difficulty: question.difficulty || interview.difficulty,
        questionPrompt: question.prompt,
        expectedKeyPoints: question.expectedKeyPoints,
        answerText: answer.answerText,
        inputMode: answer.inputMode,
        voiceMetadata: answer.voiceMetadata,
      };

      const validated =
        engine === 'openai'
          ? await aiEvaluationService.evaluateAnswer(evalInput)
          : localEvaluationService.evaluateAnswer(evalInput);

      answer.evaluation = toPersistenceEvaluation(validated);
      await answer.save();
    }
  }

  const answerByQuestionId = new Map(answers.map((a) => [a.question.toString(), a]));
  const evaluatedAnswers = answers.filter((a) => a.evaluation && a.evaluation.isEvaluated);

  const avgOverall = Math.round(
    averageOrNull(evaluatedAnswers.map((a) => a.evaluation.overallScore)) ?? 0
  );
  const avgTechnical = Math.round(
    averageOrNull(
      evaluatedAnswers.map((a) => a.evaluation.technicalKnowledge ?? a.evaluation.technicalAccuracy)
    ) ?? 0
  );
  const avgRelevance = Math.round(
    averageOrNull(evaluatedAnswers.map((a) => a.evaluation.relevance)) ?? 0
  );
  const avgClarity = Math.round(
    averageOrNull(
      evaluatedAnswers.map((a) => a.evaluation.clarity ?? a.evaluation.communicationClarity)
    ) ?? 0
  );
  const avgProblemSolving = Math.round(
    averageOrNull(evaluatedAnswers.map((a) => a.evaluation.problemSolving)) ?? 0
  );
  const avgConfidence = Math.round(
    averageOrNull(evaluatedAnswers.map((a) => a.evaluation.confidenceScore)) ?? 0
  );

  const categoryScores = {
    technicalKnowledge: avgTechnical,
    technicalAccuracy: avgTechnical,
    relevance: avgRelevance,
    clarity: avgClarity,
    communicationClarity: avgClarity,
    problemSolving: avgProblemSolving,
    confidence: avgConfidence,
  };

  const fillerCounts = answers
    .map((a) => a.voiceMetadata?.fillerWordCount)
    .filter((v) => typeof v === 'number' && Number.isFinite(v));

  const voiceSummary = {
    averageDurationSec: averageOrNull(answers.map((a) => a.voiceMetadata?.durationSec)),
    averageWordsPerMinute: averageOrNull(answers.map((a) => a.voiceMetadata?.wordsPerMinute)),
    totalFillerWords: fillerCounts.length > 0 ? fillerCounts.reduce((acc, n) => acc + n, 0) : null,
  };

  const evaluatedItems = questions.map((q) => {
    const ans = answerByQuestionId.get(q._id.toString());
    return {
      order: q.order,
      prompt: q.prompt,
      answered: Boolean(ans),
      score: ans?.evaluation?.overallScore ?? 0,
      feedback: ans?.evaluation?.feedback || 'Question was not answered.',
    };
  });

  const summaryInput = {
    jobRoleTitle: interview.jobRoleTitle,
    interviewType: interview.interviewType,
    difficulty: interview.difficulty,
    overallScore: avgOverall,
    categoryScores,
    evaluatedItems,
  };

  const aiSummary =
    engine === 'openai'
      ? await aiEvaluationService.generateInterviewReportSummary(summaryInput)
      : localEvaluationService.generateInterviewReportSummary(summaryInput);

  const questionBreakdown = questions.map((q) => {
    const ans = answerByQuestionId.get(q._id.toString());
    return {
      question: q._id,
      answer: ans ? ans._id : null,
      questionOrder: q.order,
      prompt: q.prompt,
      score: ans?.evaluation?.overallScore ?? null,
      feedback: ans?.evaluation?.feedback || '',
    };
  });

  const report = await Report.findOneAndUpdate(
    { interview: interview._id },
    {
      $set: {
        user: userId,
        overallScore: avgOverall,
        readinessLevel: deriveReadinessLevel(avgOverall),
        categoryScores,
        voiceSummary,
        summary: aiSummary.summary,
        strengths: aiSummary.strengths,
        weaknesses: aiSummary.weaknesses,
        areasForImprovement: aiSummary.areasForImprovement,
        suggestions: aiSummary.suggestions,
        recommendations: aiSummary.recommendations,
        questionBreakdown,
        questionsTotal: questions.length,
        questionsAnswered: answers.length,
        aiModel: aiSummary.aiModel,
        generatedAt: new Date(),
      },
    },
    {
      returnDocument: 'after',
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );

  interview.status = 'completed';
  interview.completedAt = new Date();
  interview.report = report._id;
  interview.overallScore = avgOverall;
  await interview.save();

  return {
    interview: interview.toJSON(),
    report: report.toJSON(),
    answers: answers.map((a) => a.toJSON()),
  };
};

const getInterviewHistory = async (userId, { page = 1, limit = 10, status, jobRoleSlug } = {}) => {
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 10));
  const skip = (safePage - 1) * safeLimit;

  const filter = { user: userId };
  if (status) filter.status = status;
  if (jobRoleSlug) filter.jobRoleSlug = String(jobRoleSlug).toLowerCase();

  const [interviews, total] = await Promise.all([
    Interview.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .populate('report', 'overallScore readinessLevel questionsTotal questionsAnswered generatedAt'),
    Interview.countDocuments(filter),
  ]);

  return {
    interviews: interviews.map((item) => item.toJSON()),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit),
    },
  };
};

const getInterviewDetails = async (userId, interviewId) => {
  const interview = await findOwnedInterview(userId, interviewId);
  const [questions, answers, report] = await Promise.all([
    Question.find({ interview: interview._id }).sort({ order: 1 }),
    Answer.find({ interview: interview._id, user: userId }),
    Report.findOne({ interview: interview._id, user: userId }),
  ]);

  return {
    interview: interview.toJSON(),
    questions: questions.map((q) => q.toJSON()),
    answers: answers.map((a) => a.toJSON()),
    report: report ? report.toJSON() : null,
  };
};

const getUserReports = async (userId, { page = 1, limit = 10 } = {}) => {
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 10));
  const skip = (safePage - 1) * safeLimit;

  const [reports, total] = await Promise.all([
    Report.find({ user: userId })
      .sort({ generatedAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .populate('interview', 'jobRoleSlug jobRoleTitle interviewType difficulty mode startedAt completedAt'),
    Report.countDocuments({ user: userId }),
  ]);

  return {
    reports: reports.map((r) => r.toJSON()),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit),
    },
  };
};

const getReportById = async (userId, reportId) => {
  const report = await Report.findOne({ _id: reportId, user: userId }).populate(
    'interview',
    'jobRoleSlug jobRoleTitle interviewType difficulty mode startedAt completedAt'
  );
  if (!report) {
    throw new ApiError(404, 'Interview report not found.', 'REPORT_NOT_FOUND');
  }
  return report.toJSON();
};

const getReportByInterviewId = async (userId, interviewId) => {
  await findOwnedInterview(userId, interviewId);
  const report = await Report.findOne({ interview: interviewId, user: userId }).populate(
    'interview',
    'jobRoleSlug jobRoleTitle interviewType difficulty mode startedAt completedAt'
  );
  if (!report) {
    throw new ApiError(
      404,
      'No report has been generated for this interview yet. Call POST /api/interviews/:interviewId/evaluate first.',
      'REPORT_NOT_FOUND'
    );
  }
  return report.toJSON();
};

module.exports = {
  startInterview,
  generateQuestionsForInterview,
  getQuestionsForInterview,
  submitAnswer,
  evaluateSingleAnswer,
  evaluateInterview,
  getInterviewHistory,
  getInterviewDetails,
  getUserReports,
  getReportById,
  getReportByInterviewId,
};
