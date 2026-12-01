const { env } = require('../config/env');
const ApiError = require('../utils/apiError');
const {
  ensureClient,
  assertTextLength,
  parseJsonContent,
  handleOpenAiError,
} = require('./openaiClient.service');

const validateScore = (value, fieldName) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0 || num > 100) {
    throw new ApiError(
      502,
      `AI evaluation returned an invalid score for "${fieldName}" (expected 0-100).`,
      'AI_RESPONSE_VALIDATION_ERROR'
    );
  }
  return Math.round(num);
};

const normalizeStringArray = (value, fieldName, { required = false, maxItems = 8 } = {}) => {
  if (!Array.isArray(value)) {
    if (required) {
      throw new ApiError(
        502,
        `AI response is missing a valid array for "${fieldName}".`,
        'AI_RESPONSE_VALIDATION_ERROR'
      );
    }
    return [];
  }

  const cleaned = value
    .filter((item) => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim().slice(0, 400))
    .slice(0, maxItems);

  if (required && cleaned.length === 0) {
    throw new ApiError(
      502,
      `AI response returned an empty list for "${fieldName}".`,
      'AI_RESPONSE_VALIDATION_ERROR'
    );
  }

  return cleaned;
};

const validateEvaluationResponse = (payload, aiModel = env.openaiModel) => {
  if (!payload || typeof payload !== 'object') {
    throw new ApiError(
      502,
      'AI answer evaluation returned an invalid JSON structure.',
      'AI_RESPONSE_VALIDATION_ERROR'
    );
  }

  const scoreSource = payload.scores && typeof payload.scores === 'object' ? payload.scores : payload;

  const technicalKnowledge = validateScore(
    scoreSource.technicalKnowledge ?? scoreSource.technicalAccuracy,
    'technicalKnowledge'
  );
  const relevance = validateScore(scoreSource.relevance, 'relevance');
  const clarity = validateScore(
    scoreSource.clarity ?? scoreSource.communicationClarity,
    'clarity'
  );
  const problemSolving = validateScore(scoreSource.problemSolving, 'problemSolving');

  const confidenceRaw = scoreSource.confidenceScore ?? scoreSource.confidence;
  const confidenceScore =
    confidenceRaw !== undefined && confidenceRaw !== null
      ? validateScore(confidenceRaw, 'confidenceScore')
      : Math.round((clarity + relevance) / 2);

  const overallRaw = scoreSource.overallScore ?? payload.overallScore;
  const overallScore =
    overallRaw !== undefined && overallRaw !== null
      ? validateScore(overallRaw, 'overallScore')
      : Math.round(
          technicalKnowledge * 0.35 +
            relevance * 0.25 +
            clarity * 0.2 +
            problemSolving * 0.2
        );

  const feedback = typeof payload.feedback === 'string' ? payload.feedback.trim() : '';
  const improvedAnswer =
    typeof (payload.improvedAnswer ?? payload.idealAnswerSummary) === 'string'
      ? String(payload.improvedAnswer ?? payload.idealAnswerSummary).trim()
      : '';

  if (!feedback || feedback.length < 10) {
    throw new ApiError(
      502,
      'AI evaluation response is missing valid feedback text.',
      'AI_RESPONSE_VALIDATION_ERROR'
    );
  }

  if (!improvedAnswer || improvedAnswer.length < 10) {
    throw new ApiError(
      502,
      'AI evaluation response is missing a valid improvedAnswer.',
      'AI_RESPONSE_VALIDATION_ERROR'
    );
  }

  const strengths = normalizeStringArray(payload.strengths, 'strengths', { required: false });
  const weaknesses = normalizeStringArray(payload.weaknesses, 'weaknesses', { required: false });
  const suggestions = normalizeStringArray(
    payload.suggestions ?? payload.improvements,
    'suggestions',
    { required: false }
  );

  const scores = {
    overallScore,
    technicalKnowledge,
    relevance,
    clarity,
    problemSolving,
    confidenceScore,
  };

  return {
    // Structured evaluation payload for API responses
    scores,
    strengths,
    weaknesses,
    suggestions,
    improvedAnswer,
    feedback,
    // Persistence fields aligned with Answer.evaluation schema
    isEvaluated: true,
    overallScore,
    technicalKnowledge,
    technicalAccuracy: technicalKnowledge,
    relevance,
    clarity,
    communicationClarity: clarity,
    problemSolving,
    confidenceScore,
    improvements: suggestions,
    idealAnswerSummary: improvedAnswer,
    evaluatedAt: new Date(),
    aiModel,
  };
};

const validateReportSummaryResponse = (payload, aiModel = env.openaiModel) => {
  if (!payload || typeof payload !== 'object') {
    throw new ApiError(
      502,
      'AI interview report summary returned an invalid JSON structure.',
      'AI_RESPONSE_VALIDATION_ERROR'
    );
  }

  const summary = typeof payload.summary === 'string' ? payload.summary.trim() : '';
  if (!summary || summary.length < 15) {
    throw new ApiError(
      502,
      'AI interview report summary is missing a valid executive summary.',
      'AI_RESPONSE_VALIDATION_ERROR'
    );
  }

  const strengths = normalizeStringArray(payload.strengths, 'strengths', { required: false });
  const weaknesses = normalizeStringArray(
    payload.weaknesses ?? payload.areasForImprovement,
    'weaknesses',
    { required: false }
  );
  const suggestions = normalizeStringArray(
    payload.suggestions ?? payload.recommendations,
    'suggestions',
    { required: false }
  );

  return {
    summary,
    strengths,
    weaknesses,
    areasForImprovement: weaknesses,
    suggestions,
    recommendations: suggestions,
    aiModel,
  };
};

const evaluateAnswer = async ({
  jobRoleTitle,
  difficulty = 'medium',
  questionPrompt,
  expectedKeyPoints = [],
  answerText,
  inputMode = 'voice',
  voiceMetadata = {},
}) => {
  assertTextLength(jobRoleTitle, 150, 'jobRoleTitle');
  assertTextLength(questionPrompt, 2000, 'questionPrompt');
  assertTextLength(answerText, 10000, 'answerText');

  const client = ensureClient();

  const systemPrompt = [
    'You are a strict, fair senior technical interviewer evaluating a candidate response.',
    'Evaluate the answer across four core dimensions: technicalKnowledge, relevance, clarity, and problemSolving (each 0-100), plus confidenceScore and overallScore (0-100).',
    'Provide specific strengths, weaknesses, actionable suggestions, constructive feedback, and an improvedAnswer that demonstrates an interview-ready response.',
    'Respond ONLY with a valid JSON object matching outputSchema.',
  ].join(' ');

  const userPrompt = JSON.stringify({
    task: 'evaluate_interview_answer',
    jobRole: jobRoleTitle,
    difficulty,
    question: questionPrompt,
    expectedKeyPoints,
    inputMode,
    voiceMetadata,
    candidateAnswer: answerText,
    outputSchema: {
      scores: {
        overallScore: 'integer 0-100',
        technicalKnowledge: 'integer 0-100',
        relevance: 'integer 0-100',
        clarity: 'integer 0-100',
        problemSolving: 'integer 0-100',
        confidenceScore: 'integer 0-100',
      },
      feedback: 'string (2-4 concise sentences)',
      strengths: ['string'],
      weaknesses: ['string'],
      suggestions: ['string (concrete actionable advice)'],
      improvedAnswer: 'string (strong concise model answer the candidate can learn from)',
    },
  });

  try {
    const completion = await client.chat.completions.create({
      model: env.openaiModel,
      temperature: 0.3,
      max_tokens: env.openaiMaxTokens,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    });

    const content = completion.choices?.[0]?.message?.content;
    const parsed = parseJsonContent(content, 'evaluating answer');

    return validateEvaluationResponse(parsed, env.openaiModel);
  } catch (err) {
    return handleOpenAiError(err, 'evaluating answer');
  }
};

const generateInterviewReportSummary = async ({
  jobRoleTitle,
  interviewType,
  difficulty,
  overallScore,
  categoryScores,
  evaluatedItems,
}) => {
  assertTextLength(jobRoleTitle, 150, 'jobRoleTitle');

  const client = ensureClient();

  const systemPrompt = [
    'You are a career coach and technical interview panelist.',
    'Synthesize a concise, realistic final mock interview report from the evaluated answers.',
    'Respond ONLY with valid JSON matching outputSchema.',
  ].join(' ');

  const userPrompt = JSON.stringify({
    task: 'generate_interview_report_summary',
    jobRole: jobRoleTitle,
    interviewType,
    difficulty,
    overallScore,
    categoryScores,
    evaluatedItems,
    outputSchema: {
      summary: 'string (3-5 sentence executive summary)',
      strengths: ['string'],
      weaknesses: ['string'],
      suggestions: ['string (concrete study and practice recommendations)'],
    },
  });

  try {
    const completion = await client.chat.completions.create({
      model: env.openaiModel,
      temperature: 0.4,
      max_tokens: env.openaiMaxTokens,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    });

    const content = completion.choices?.[0]?.message?.content;
    const parsed = parseJsonContent(content, 'generating interview report');

    return validateReportSummaryResponse(parsed, env.openaiModel);
  } catch (err) {
    return handleOpenAiError(err, 'generating interview report');
  }
};

module.exports = {
  evaluateAnswer,
  generateInterviewReportSummary,
  validateEvaluationResponse,
  validateReportSummaryResponse,
};
