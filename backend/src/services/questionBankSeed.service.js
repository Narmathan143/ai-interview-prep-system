const QuestionBank = require('../models/QuestionBank.model');
const Question = require('../models/Question.model');
const {
  getAllBankQuestions,
  selectQuestionsFromPool,
  getRoleQuestionStats,
} = require('../config/questionBank');

let seedPromise = null;

/**
 * Idempotently syncs all predefined role questions into MongoDB Atlas (`question_bank`).
 * Safe to run repeatedly: uses upsert keyed by unique `promptHash` and NEVER modifies or
 * deletes users, interviews, questions, answers, or reports.
 */
const seedQuestionBank = async () => {
  const allQuestions = getAllBankQuestions();
  if (allQuestions.length === 0) {
    return { totalSource: 0, inserted: 0, matched: 0, modified: 0, totalInDb: 0 };
  }

  await QuestionBank.init();

  const operations = allQuestions.map((item) => ({
    updateOne: {
      filter: { promptHash: item.promptHash },
      update: {
        $setOnInsert: {
          roleSlug: item.roleSlug,
          category: item.category,
          difficulty: item.difficulty,
          topic: item.topic,
          prompt: item.prompt,
          promptHash: item.promptHash,
          expectedKeyPoints: item.expectedKeyPoints,
          keywords: item.keywords,
          suggestedTimeLimitSec: item.suggestedTimeLimitSec,
          sampleAnswer: item.sampleAnswer,
          experienceTag: item.experienceTag || 'all',
          isActive: true,
        },
      },
      upsert: true,
    },
  }));

  // Batch writes in chunks of 250 for reliable Atlas throughput
  let inserted = 0;
  let matched = 0;
  let modified = 0;
  const BATCH_SIZE = 250;

  for (let i = 0; i < operations.length; i += BATCH_SIZE) {
    const batch = operations.slice(i, i + BATCH_SIZE);
    const res = await QuestionBank.bulkWrite(batch, { ordered: false });
    inserted += res.upsertedCount || 0;
    matched += res.matchedCount || 0;
    modified += res.modifiedCount || 0;
  }

  const totalInDb = await QuestionBank.countDocuments({ isActive: true });

  return {
    totalSource: allQuestions.length,
    inserted,
    matched,
    modified,
    totalInDb,
  };
};

const ensureQuestionBankSeeded = async () => {
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        const expectedTotal = getAllBankQuestions().length;
        const currentCount = await QuestionBank.countDocuments({ isActive: true });
        if (currentCount >= expectedTotal) {
          return { skipped: true, totalInDb: currentCount };
        }
        const summary = await seedQuestionBank();
        console.log(
          `[QuestionBank] Synced MongoDB question_bank: ${summary.inserted} new inserted, ${summary.totalInDb} active total.`
        );
        return summary;
      } finally {
        seedPromise = null;
      }
    })();
  }
  return seedPromise;
};

/**
 * Selects random, non-repeating questions for an interview directly from MongoDB `question_bank`,
 * prioritizing questions the user has NOT recently seen while guaranteeing exact requested count.
 */
const selectQuestionsForUser = async ({
  userId,
  interviewId,
  jobRoleSlug,
  difficulty = 'medium',
  interviewType = 'mixed',
  count = 10,
}) => {
  await ensureQuestionBankSeeded();

  const normalizedRole = String(jobRoleSlug || '').trim().toLowerCase();
  const dbPool = await QuestionBank.find({ roleSlug: normalizedRole, isActive: true }).lean();

  const recentFilter = { user: userId };
  if (interviewId) {
    recentFilter.interview = { $ne: interviewId };
  }

  const recentDocs = await Question.find(recentFilter)
    .sort({ createdAt: -1 })
    .limit(200)
    .select('prompt')
    .lean();

  const recentPrompts = new Set(
    recentDocs.map((doc) => String(doc.prompt || '').trim().toLowerCase()).filter(Boolean)
  );

  const poolToUse = dbPool.length > 0 ? dbPool : getAllBankQuestions().filter((q) => q.roleSlug === normalizedRole);

  return selectQuestionsFromPool({
    pool: poolToUse,
    difficulty,
    interviewType,
    count,
    recentPrompts,
  });
};

module.exports = {
  seedQuestionBank,
  ensureQuestionBankSeeded,
  selectQuestionsForUser,
  getRoleQuestionStats,
};
