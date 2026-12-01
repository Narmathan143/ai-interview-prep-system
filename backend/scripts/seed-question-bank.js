const { env } = require('../src/config/env');
const { connectDatabase, disconnectDatabase } = require('../src/config/db');
const { seedQuestionBank } = require('../src/services/questionBankSeed.service');
const QuestionBank = require('../src/models/QuestionBank.model');

const run = async () => {
  if (!env.mongodbUri) {
    console.error('[Seed QuestionBank] MONGODB_URI is not configured in backend/.env.');
    process.exit(1);
  }

  try {
    await connectDatabase();
    const result = await seedQuestionBank();
    console.log(
      `[Seed QuestionBank] Complete: source=${result.totalSource}, newlyInserted=${result.inserted}, alreadyPresent=${result.matched}, totalActiveInDb=${result.totalInDb}`
    );

    const perRole = await QuestionBank.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$roleSlug', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    perRole.forEach((entry) => {
      console.log(`  - ${entry._id}: ${entry.count} unique questions`);
    });

    await disconnectDatabase();
    process.exit(0);
  } catch (err) {
    console.error('[Seed QuestionBank] Failed:', err.message);
    await disconnectDatabase().catch(() => {});
    process.exit(1);
  }
};

run();
