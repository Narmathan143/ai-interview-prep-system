const mongoose = require('mongoose');
const { env } = require('../src/config/env');
const { connectDatabase, disconnectDatabase, pingDatabase } = require('../src/config/db');

// Load models so schema registration and indexes can be verified
const User = require('../src/models/User.model');
const Interview = require('../src/models/Interview.model');
const Question = require('../src/models/Question.model');
const Answer = require('../src/models/Answer.model');
const Report = require('../src/models/Report.model');
const QuestionBank = require('../src/models/QuestionBank.model');

const run = async () => {
  if (!env.mongodbUri) {
    console.error('[Verify DB] MONGODB_URI is missing or still set to a placeholder.');
    console.error('[Verify DB] Create backend/.env from backend/.env.example and set MONGODB_URI.');
    process.exit(1);
  }

  try {
    await connectDatabase();
    const ping = await pingDatabase();
    console.log(`[Verify DB] Atlas ping OK (${ping.latencyMs}ms).`);

    const models = [User, Interview, Question, Answer, Report, QuestionBank];
    for (const Model of models) {
      await Model.init();
      console.log(`[Verify DB] Model "${Model.modelName}" collection "${Model.collection.name}" indexes ready.`);
    }

    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(
      `[Verify DB] Active collections (${collections.length}): ${collections.map((c) => c.name).join(', ') || '(none yet)'}`
    );

    await disconnectDatabase();
    console.log('[Verify DB] MongoDB Atlas verification succeeded.');
    process.exit(0);
  } catch (err) {
    console.error('[Verify DB] Connection check failed:', err.message);
    await disconnectDatabase().catch(() => {});
    process.exit(1);
  }
};

run();
