/**
 * Aggregated predefined interview question bank (100 unique questions per role x 11 roles = 1,100 questions).
 * Powers MongoDB Atlas seeding, randomized non-repeating interview selection, and local rule-based evaluation.
 */

const fullStackBank = require('./questionBanks/full-stack-developer.questions');
const backendBank = require('./questionBanks/backend-developer.questions');
const frontendBank = require('./questionBanks/frontend-developer.questions');
const androidBank = require('./questionBanks/android-developer.questions');
const javaBank = require('./questionBanks/java-developer.questions');
const pythonBank = require('./questionBanks/python-developer.questions');
const dataAnalystBank = require('./questionBanks/data-analyst.questions');
const qaAutomationBank = require('./questionBanks/qa-automation-engineer.questions');
const webBank = require('./questionBanks/web-developer.questions');
const databaseBank = require('./questionBanks/database-developer.questions');
const hrBehavioralBank = require('./questionBanks/hr-behavioral-general.questions');

const QUESTION_BANKS_BY_ROLE = {
  'full-stack-developer': fullStackBank,
  'backend-developer': backendBank,
  'frontend-developer': frontendBank,
  'android-developer': androidBank,
  'java-developer': javaBank,
  'python-developer': pythonBank,
  'data-analyst': dataAnalystBank,
  'qa-automation-engineer': qaAutomationBank,
  'web-developer': webBank,
  'database-developer': databaseBank,
  'hr-behavioral-general': hrBehavioralBank,
};

const QUESTION_BANK = Object.values(QUESTION_BANKS_BY_ROLE).flat();

const PROMPT_LOOKUP_MAP = new Map();
for (const item of QUESTION_BANK) {
  const key = String(item.prompt || '').trim().toLowerCase();
  if (key && !PROMPT_LOOKUP_MAP.has(key)) {
    PROMPT_LOOKUP_MAP.set(key, item);
  }
}

const getAllBankQuestions = () => QUESTION_BANK;

const findBankQuestionByPrompt = (prompt) => {
  const normalized = String(prompt || '').trim().toLowerCase();
  return PROMPT_LOOKUP_MAP.get(normalized) || null;
};

const getRoleQuestionStats = (roleSlug) => {
  const bank = QUESTION_BANKS_BY_ROLE[String(roleSlug || '').trim().toLowerCase()] || [];
  const categories = {};
  const difficulties = { easy: 0, medium: 0, hard: 0 };

  for (const q of bank) {
    categories[q.category] = (categories[q.category] || 0) + 1;
    if (difficulties[q.difficulty] !== undefined) {
      difficulties[q.difficulty] += 1;
    }
  }

  return {
    total: bank.length,
    categories,
    difficulties,
  };
};

const shuffleArray = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const matchesInterviewType = (questionCategory, interviewType) => {
  if (!interviewType || interviewType === 'mixed') return true;
  if (interviewType === 'technical') {
    return [
      'technical',
      'programming_practical',
      'logical_problem_solving',
      'scenario_based',
      'system_design',
      'problem_solving',
    ].includes(questionCategory);
  }
  if (interviewType === 'behavioral') {
    return ['behavioral', 'scenario_based', 'hr'].includes(questionCategory);
  }
  if (interviewType === 'hr') {
    return ['hr', 'behavioral'].includes(questionCategory);
  }
  return true;
};

/**
 * Randomly selects `count` unique questions from a role's pool while avoiding recently asked prompts
 * whenever enough unused questions exist. Never repeats a question within the same interview.
 */
const selectQuestionsFromPool = ({
  pool = [],
  difficulty = 'medium',
  interviewType = 'mixed',
  count = 10,
  recentPrompts = new Set(),
}) => {
  const safeCount = Math.min(100, Math.max(1, Number.parseInt(count, 10) || 10));
  const normalizedDiff = String(difficulty || 'medium').trim().toLowerCase();

  const isRecent = (q) => recentPrompts.has(String(q.prompt || '').trim().toLowerCase());

  const unusedPool = pool.filter((q) => !isRecent(q));
  const recentPool = pool.filter((q) => isRecent(q));

  const buildPriorityBuckets = (sourcePool) => {
    // When full 100 or mixed session is requested, keep balanced representation while honoring difficulty first
    const exactTypeAndDiff = shuffleArray(
      sourcePool.filter((q) => matchesInterviewType(q.category, interviewType) && q.difficulty === normalizedDiff)
    );
    const exactTypeOtherDiff = shuffleArray(
      sourcePool.filter((q) => matchesInterviewType(q.category, interviewType) && q.difficulty !== normalizedDiff)
    );
    const remainingSameDiff = shuffleArray(
      sourcePool.filter((q) => !matchesInterviewType(q.category, interviewType) && q.difficulty === normalizedDiff)
    );
    const remainingOther = shuffleArray(
      sourcePool.filter((q) => !matchesInterviewType(q.category, interviewType) && q.difficulty !== normalizedDiff)
    );

    // If user requested mixed interview & count < pool.length, diversify across categories and difficulties
    if (!interviewType || interviewType === 'mixed') {
      const mixedAll = shuffleArray(sourcePool);
      const preferredDiffFirst = [
        ...shuffleArray(sourcePool.filter((q) => q.difficulty === normalizedDiff)),
        ...shuffleArray(sourcePool.filter((q) => q.difficulty !== normalizedDiff)),
      ];
      return count >= 50 ? [mixedAll] : [preferredDiffFirst, mixedAll];
    }

    return [exactTypeAndDiff, exactTypeOtherDiff, remainingSameDiff, remainingOther];
  };

  const buckets = [
    ...buildPriorityBuckets(unusedPool),
    ...buildPriorityBuckets(recentPool),
  ];

  const selected = [];
  const seenPrompts = new Set();

  for (const bucket of buckets) {
    for (const item of bucket) {
      if (selected.length >= safeCount) break;
      const key = String(item.prompt || '').trim().toLowerCase();
      if (!key || seenPrompts.has(key)) continue;
      seenPrompts.add(key);

      selected.push({
        order: selected.length + 1,
        prompt: item.prompt,
        category: item.category,
        difficulty: item.difficulty,
        topic: item.topic,
        expectedKeyPoints: item.expectedKeyPoints || [],
        suggestedTimeLimitSec: item.suggestedTimeLimitSec || 120,
        aiModel: 'predefined-bank-v2',
      });
    }
    if (selected.length >= safeCount) break;
  }

  return {
    questions: selected,
    aiModel: 'predefined-bank-v2',
  };
};

const selectPredefinedQuestions = ({
  jobRoleSlug,
  difficulty = 'medium',
  interviewType = 'mixed',
  count = 10,
  recentPrompts = new Set(),
}) => {
  const normalizedRole = String(jobRoleSlug || '').trim().toLowerCase();
  const rolePool = QUESTION_BANKS_BY_ROLE[normalizedRole] || QUESTION_BANK;

  return selectQuestionsFromPool({
    pool: rolePool,
    difficulty,
    interviewType,
    count,
    recentPrompts,
  });
};

module.exports = {
  QUESTION_BANK,
  QUESTION_BANKS_BY_ROLE,
  getAllBankQuestions,
  getRoleQuestionStats,
  findBankQuestionByPrompt,
  selectQuestionsFromPool,
  selectPredefinedQuestions,
};
