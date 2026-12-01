const { env } = require('../config/env');
const ApiError = require('../utils/apiError');
const {
  ensureClient,
  assertTextLength,
  parseJsonContent,
  handleOpenAiError,
} = require('./openaiClient.service');

const ALLOWED_CATEGORIES = new Set([
  'technical',
  'behavioral',
  'hr',
  'system_design',
  'problem_solving',
  'general',
]);

const ALLOWED_DIFFICULTIES = new Set(['easy', 'medium', 'hard']);

const validateGeneratedQuestionsResponse = (
  payload,
  { expectedCount, defaultDifficulty = 'medium', defaultTopic = 'General', aiModel = env.openaiModel } = {}
) => {
  if (!payload || typeof payload !== 'object' || !Array.isArray(payload.questions)) {
    throw new ApiError(
      502,
      'AI question generation response is missing a valid "questions" array.',
      'AI_RESPONSE_VALIDATION_ERROR'
    );
  }

  const seenPrompts = new Set();
  const validated = [];

  for (const item of payload.questions) {
    if (!item || typeof item !== 'object') {
      continue;
    }

    const prompt = typeof item.prompt === 'string' ? item.prompt.trim() : '';
    if (prompt.length < 10 || prompt.length > 2000) {
      continue;
    }

    const normalizedKey = prompt.toLowerCase();
    if (seenPrompts.has(normalizedKey)) {
      continue;
    }
    seenPrompts.add(normalizedKey);

    const category = ALLOWED_CATEGORIES.has(item.category) ? item.category : 'technical';
    const difficulty = ALLOWED_DIFFICULTIES.has(item.difficulty) ? item.difficulty : defaultDifficulty;
    const topic =
      typeof item.topic === 'string' && item.topic.trim()
        ? item.topic.trim().slice(0, 120)
        : String(defaultTopic).slice(0, 120);

    const expectedKeyPoints = Array.isArray(item.expectedKeyPoints)
      ? item.expectedKeyPoints
          .filter((pt) => typeof pt === 'string' && pt.trim().length > 0)
          .map((pt) => pt.trim().slice(0, 200))
          .slice(0, 8)
      : [];

    const parsedLimit = Number(item.suggestedTimeLimitSec);
    const suggestedTimeLimitSec =
      Number.isFinite(parsedLimit) && parsedLimit >= 30 && parsedLimit <= 600
        ? Math.round(parsedLimit)
        : 120;

    validated.push({
      order: validated.length + 1,
      prompt,
      category,
      difficulty,
      topic,
      expectedKeyPoints,
      suggestedTimeLimitSec,
      aiModel,
    });

    if (expectedCount && validated.length >= expectedCount) {
      break;
    }
  }

  if (validated.length === 0) {
    throw new ApiError(
      502,
      'AI question generation returned no valid interview questions after validation.',
      'AI_RESPONSE_VALIDATION_ERROR'
    );
  }

  if (expectedCount && validated.length < Math.min(expectedCount, 1)) {
    throw new ApiError(
      502,
      'AI question generation returned fewer questions than requested.',
      'AI_RESPONSE_VALIDATION_ERROR'
    );
  }

  return validated;
};

const generateInterviewQuestions = async ({
  jobRoleTitle,
  interviewType = 'mixed',
  difficulty = 'medium',
  count = 5,
  skills = [],
  experienceLevel = 'fresher',
}) => {
  assertTextLength(jobRoleTitle, 150, 'jobRoleTitle');

  const safeCount = Math.min(15, Math.max(1, Number.parseInt(count, 10) || 5));
  const safeDifficulty = ALLOWED_DIFFICULTIES.has(difficulty) ? difficulty : 'medium';
  const safeSkills = Array.isArray(skills)
    ? skills
        .filter((s) => typeof s === 'string' && s.trim())
        .map((s) => s.trim().slice(0, 60))
        .slice(0, 15)
    : [];

  const client = ensureClient();

  const systemPrompt = [
    'You are a senior technical and HR interviewer conducting voice-based mock interviews for MCA and computer science candidates.',
    'Generate distinct, realistic, spoken-friendly interview questions tailored to the job role, difficulty, interview type, and candidate experience.',
    'Do not include markdown formatting or numbering prefixes in the prompt text.',
    'Respond ONLY with a valid JSON object matching the exact outputSchema.',
  ].join(' ');

  const userPrompt = JSON.stringify({
    task: 'generate_interview_questions',
    jobRole: jobRoleTitle,
    interviewType,
    difficulty: safeDifficulty,
    experienceLevel,
    skills: safeSkills,
    count: safeCount,
    outputSchema: {
      questions: [
        {
          prompt: 'string (clear spoken question, 10-500 chars)',
          category: 'technical | behavioral | hr | system_design | problem_solving | general',
          difficulty: 'easy | medium | hard',
          topic: 'string (core skill or topic tested)',
          expectedKeyPoints: ['string (3-5 concise points a strong answer covers)'],
          suggestedTimeLimitSec: 'integer between 60 and 300',
        },
      ],
    },
  });

  try {
    const completion = await client.chat.completions.create({
      model: env.openaiModel,
      temperature: 0.7,
      max_tokens: env.openaiMaxTokens,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    });

    const content = completion.choices?.[0]?.message?.content;
    const parsed = parseJsonContent(content, 'generating interview questions');

    const questions = validateGeneratedQuestionsResponse(parsed, {
      expectedCount: safeCount,
      defaultDifficulty: safeDifficulty,
      defaultTopic: jobRoleTitle,
      aiModel: env.openaiModel,
    });

    return {
      questions,
      aiModel: env.openaiModel,
      usage: completion.usage || null,
    };
  } catch (err) {
    return handleOpenAiError(err, 'generating interview questions');
  }
};

module.exports = {
  generateInterviewQuestions,
  validateGeneratedQuestionsResponse,
};
