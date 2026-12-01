const crypto = require('crypto');

const ALLOWED_CATEGORIES = [
  'technical',
  'programming_practical',
  'hr',
  'behavioral',
  'logical_problem_solving',
  'scenario_based',
];

const EXPECTED_CATEGORY_COUNTS = {
  technical: 30,
  programming_practical: 20,
  hr: 15,
  behavioral: 15,
  logical_problem_solving: 10,
  scenario_based: 10,
};

const computePromptHash = (roleSlug, prompt) =>
  crypto
    .createHash('sha256')
    .update(`${String(roleSlug).trim().toLowerCase()}::${String(prompt).trim().toLowerCase()}`)
    .digest('hex');

const buildRoleBank = (roleSlug, entries) =>
  entries.map((entry) => {
    const [
      category,
      difficulty,
      topic,
      prompt,
      expectedKeyPoints,
      keywords,
      sampleAnswer,
      experienceTag = 'all',
    ] = entry;

    const cleanPrompt = String(prompt).trim();
    const cleanDiff = String(difficulty).trim().toLowerCase();

    return {
      roleSlug,
      category,
      difficulty: cleanDiff,
      topic: String(topic).trim(),
      prompt: cleanPrompt,
      promptHash: computePromptHash(roleSlug, cleanPrompt),
      expectedKeyPoints: Array.isArray(expectedKeyPoints) ? expectedKeyPoints : [],
      keywords: Array.isArray(keywords) ? keywords : [],
      suggestedTimeLimitSec: cleanDiff === 'hard' ? 180 : cleanDiff === 'medium' ? 150 : 120,
      sampleAnswer: String(sampleAnswer).trim(),
      experienceTag,
    };
  });

module.exports = {
  ALLOWED_CATEGORIES,
  EXPECTED_CATEGORY_COUNTS,
  computePromptHash,
  buildRoleBank,
};
