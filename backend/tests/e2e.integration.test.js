process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const createApp = require('../src/app');
const { env } = require('../src/config/env');
const { connectDatabase, disconnectDatabase } = require('../src/config/db');
const User = require('../src/models/User.model');

let mongoServer;
let app;
let previousJwtSecret;
let previousMongoUri;

// Shared state across ordered E2E flow tests
let studentAWebToken = '';
let studentAAndroidToken = '';
let studentAId = '';
let studentBToken = '';
let webInterviewId = '';
let webReportId = '';
let androidInterviewId = '';

test.before(async () => {
  previousJwtSecret = env.jwtSecret;
  previousMongoUri = env.mongodbUri;

  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri('ai_interview_e2e');

  env.mongodbUri = uri;
  env.jwtSecret = 'e2e-integration-test-secret-key-64-bytes-minimum-for-jwt-signing';

  await connectDatabase(uri);
  app = createApp();
});

test.after(async () => {
  await disconnectDatabase();
  if (mongoServer) {
    await mongoServer.stop();
  }
  env.jwtSecret = previousJwtSecret;
  env.mongodbUri = previousMongoUri;
});

test('E2E 1: GET /api/health reports healthy connected MongoDB and hides secrets', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.status, 'ok');
  assert.equal(res.body.services.database.status, 'connected');
  assert.equal(res.body.services.database.pingOk, true);
  assert.equal(res.body.services.auth.configured, true);
  assert.equal(JSON.stringify(res.body).includes(env.jwtSecret), false);
});

test('E2E 2: CORS permits Web origins and Android native requests while blocking untrusted origins', async () => {
  const webOriginRes = await request(app)
    .get('/api/job-roles')
    .set('Origin', 'http://127.0.0.1:5500');
  assert.equal(webOriginRes.status, 200);
  assert.equal(webOriginRes.headers['access-control-allow-origin'], 'http://127.0.0.1:5500');

  const androidRes = await request(app)
    .get('/api/job-roles')
    .set('X-Client-Platform', 'android');
  assert.equal(androidRes.status, 200);

  const blockedRes = await request(app)
    .get('/api/job-roles')
    .set('Origin', 'https://untrusted-site.example');
  assert.equal(blockedRes.status, 403);
  assert.equal(blockedRes.body.error.code, 'CORS_NOT_ALLOWED');
});

test('E2E 3: Job roles API exposes all 7 Android interview categories plus full catalog', async () => {
  const res = await request(app).get('/api/job-roles');
  assert.equal(res.status, 200);
  const slugs = res.body.data.jobRoles.map((r) => r.slug);
  const requiredSeven = [
    'java-developer',
    'python-developer',
    'web-developer',
    'frontend-developer',
    'backend-developer',
    'full-stack-developer',
    'database-developer',
  ];
  for (const slug of requiredSeven) {
    assert.ok(slugs.includes(slug), `Missing required job role slug: ${slug}`);
  }
});

test('E2E 4: Student registers on Web, password is stored bcrypt-hashed, duplicate email rejected', async () => {
  const regRes = await request(app)
    .post('/api/auth/register')
    .set('X-Client-Platform', 'web')
    .send({
      fullName: 'Ananya Nair',
      email: 'ananya.mca@example.com',
      password: 'Password123',
      targetRole: 'full-stack-developer',
      experienceLevel: 'fresher',
    });

  assert.equal(regRes.status, 201);
  assert.equal(regRes.body.success, true);
  assert.ok(regRes.body.data.token);
  assert.equal(regRes.body.data.user.password, undefined);

  studentAWebToken = regRes.body.data.token;
  studentAId = regRes.body.data.user.id;

  // Verify real bcrypt password hash in MongoDB (never plaintext)
  const storedDoc = await User.findById(studentAId).select('+password');
  assert.ok(storedDoc);
  assert.notEqual(storedDoc.password, 'Password123');
  assert.ok(storedDoc.password.startsWith('$2'));

  // Duplicate email check
  const dupRes = await request(app).post('/api/auth/register').send({
    fullName: 'Duplicate User',
    email: 'ananya.mca@example.com',
    password: 'Password123',
  });
  assert.equal(dupRes.status, 409);
  assert.equal(dupRes.body.error.code, 'EMAIL_ALREADY_REGISTERED');
});

test('E2E 5: Shared Login — Web-registered student logs in from Android with same credentials', async () => {
  const badLogin = await request(app)
    .post('/api/auth/login')
    .set('X-Client-Platform', 'android')
    .send({
      email: 'ananya.mca@example.com',
      password: 'WrongPassword999',
    });
  assert.equal(badLogin.status, 401);

  const androidLogin = await request(app)
    .post('/api/auth/login')
    .set('X-Client-Platform', 'android')
    .send({
      email: 'ananya.mca@example.com',
      password: 'Password123',
    });

  assert.equal(androidLogin.status, 200);
  assert.equal(androidLogin.body.data.user.id, studentAId);
  assert.ok(androidLogin.body.data.token);
  studentAAndroidToken = androidLogin.body.data.token;
});

test('E2E 6: Profile update from Android persists in MongoDB and syncs to Web', async () => {
  const updateRes = await request(app)
    .put('/api/users/profile')
    .set('Authorization', `Bearer ${studentAAndroidToken}`)
    .set('X-Client-Platform', 'android')
    .send({
      fullName: 'Ananya Nair MCA',
      targetRole: 'backend-developer',
      experienceLevel: 'intern',
      skills: ['Node.js', 'Kotlin', 'MongoDB'],
      bio: 'Final-year MCA student focused on backend and Android systems.',
      education: {
        degree: 'MCA',
        institution: 'National Institute of Technology',
        graduationYear: 2026,
      },
    });
  assert.equal(updateRes.status, 200);

  const webProfileRes = await request(app)
    .get('/api/users/profile')
    .set('Authorization', `Bearer ${studentAWebToken}`)
    .set('X-Client-Platform', 'web');
  assert.equal(webProfileRes.status, 200);
  assert.equal(webProfileRes.body.data.user.fullName, 'Ananya Nair MCA');
  assert.equal(webProfileRes.body.data.user.targetRole, 'backend-developer');
  assert.deepEqual(webProfileRes.body.data.user.skills, ['Node.js', 'Kotlin', 'MongoDB']);
  assert.equal(webProfileRes.body.data.user.education.degree, 'MCA');
});

test('E2E 7: Full Web interview lifecycle (predefined questions, voice + manual answers, local rule-based evaluation, saved report)', async () => {
  // 1. Start interview from Web
  const startRes = await request(app)
    .post('/api/interviews/start')
    .set('Authorization', `Bearer ${studentAWebToken}`)
    .set('X-Client-Platform', 'web')
    .send({
      jobRoleSlug: 'full-stack-developer',
      difficulty: 'medium',
      interviewType: 'mixed',
      mode: 'voice',
      totalQuestions: 3,
      clientPlatform: 'web',
    });
  assert.equal(startRes.status, 201);
  webInterviewId = startRes.body.data.interview.id;

  // 2. Generate predefined questions (local engine, no OpenAI)
  const genRes = await request(app)
    .post(`/api/interviews/${webInterviewId}/questions/generate`)
    .set('Authorization', `Bearer ${studentAWebToken}`)
    .send({ count: 3, engine: 'local' });
  assert.equal(genRes.status, 201);
  assert.equal(genRes.body.data.engine, 'local');
  const questions = genRes.body.data.questions;
  assert.equal(questions.length, 3);

  // 3. Submit Q1 as voice answer addressing the randomly selected question's expected key points & evaluate immediately
  const q1AnswerText = `In my project, I handle this step by step because ${questions[0].expectedKeyPoints.join('. Furthermore, ')}. For example, we validate inputs and handle edge cases cleanly to ensure reliability and security.`;
  const ans1Res = await request(app)
    .post(`/api/interviews/${webInterviewId}/answers`)
    .set('Authorization', `Bearer ${studentAWebToken}`)
    .send({
      questionId: questions[0].id,
      answerText: q1AnswerText,
      inputMode: 'voice',
      responseTimeSec: 28,
      voiceMetadata: { durationSec: 22, wordsPerMinute: 125, fillerWordCount: 0 },
    });
  assert.equal(ans1Res.status, 201);
  const answer1Id = ans1Res.body.data.answer.id;

  const eval1Res = await request(app)
    .post(`/api/interviews/${webInterviewId}/answers/${answer1Id}/evaluate`)
    .set('Authorization', `Bearer ${studentAWebToken}`)
    .send({ engine: 'local' });
  assert.equal(eval1Res.status, 200);
  const eval1 = eval1Res.body.data.answer.evaluation;
  assert.equal(eval1.isEvaluated, true);
  assert.equal(eval1.aiModel, 'local-rule-based-v1');
  assert.ok(eval1.overallScore >= 50 && eval1.overallScore <= 100);
  assert.ok(Array.isArray(eval1.strengths) && eval1.strengths.length > 0);
  assert.ok(Array.isArray(eval1.missingKeywords));
  assert.ok(Array.isArray(eval1.suggestions) && eval1.suggestions.length > 0);
  assert.ok(eval1.improvedAnswer.length > 20);

  // 4. Submit Q2 as manual fallback answer
  const ans2Res = await request(app)
    .post(`/api/interviews/${webInterviewId}/answers`)
    .set('Authorization', `Bearer ${studentAWebToken}`)
    .send({
      questionId: questions[1].id,
      answerText:
        'Callbacks can nest deeply while Promises chain cleanly and async/await uses try/catch blocks to handle errors and pass them to Express error middleware.',
      inputMode: 'text',
      responseTimeSec: 35,
    });
  assert.equal(ans2Res.status, 201);

  // 5. Complete & evaluate full interview to generate Report
  const finishRes = await request(app)
    .post(`/api/interviews/${webInterviewId}/evaluate`)
    .set('Authorization', `Bearer ${studentAWebToken}`)
    .send({ engine: 'local' });
  assert.equal(finishRes.status, 200);
  assert.equal(finishRes.body.data.interview.status, 'completed');
  assert.ok(finishRes.body.data.report.overallScore > 0);
  assert.equal(finishRes.body.data.report.questionsTotal, 3);
  assert.equal(finishRes.body.data.report.questionsAnswered, 2);
  webReportId = finishRes.body.data.report.id;
});

test('E2E 8: Shared History & Reports — Android reads Web results and saves an Android interview visible on Web', async () => {
  // Android fetches history and sees Web interview
  const androidHistRes = await request(app)
    .get('/api/interviews/history')
    .set('Authorization', `Bearer ${studentAAndroidToken}`)
    .set('X-Client-Platform', 'android');
  assert.equal(androidHistRes.status, 200);
  assert.equal(androidHistRes.body.data.interviews.length, 1);
  assert.equal(androidHistRes.body.data.interviews[0].id, webInterviewId);
  assert.equal(androidHistRes.body.data.interviews[0].status, 'completed');

  // Android fetches full report of the Web interview
  const androidReportRes = await request(app)
    .get(`/api/reports/interview/${webInterviewId}`)
    .set('Authorization', `Bearer ${studentAAndroidToken}`);
  assert.equal(androidReportRes.status, 200);
  assert.equal(androidReportRes.body.data.report.id, webReportId);

  // Android starts & completes a Database Developer interview
  const startAndroidRes = await request(app)
    .post('/api/interviews/start')
    .set('Authorization', `Bearer ${studentAAndroidToken}`)
    .set('X-Client-Platform', 'android')
    .send({
      jobRoleSlug: 'database-developer',
      difficulty: 'easy',
      interviewType: 'technical',
      mode: 'voice',
      totalQuestions: 2,
      clientPlatform: 'android',
    });
  assert.equal(startAndroidRes.status, 201);
  androidInterviewId = startAndroidRes.body.data.interview.id;

  const qRes = await request(app)
    .post(`/api/interviews/${androidInterviewId}/questions/generate`)
    .set('Authorization', `Bearer ${studentAAndroidToken}`)
    .send({ count: 2, engine: 'local' });
  assert.equal(qRes.status, 201);

  await request(app)
    .post(`/api/interviews/${androidInterviewId}/answers`)
    .set('Authorization', `Bearer ${studentAAndroidToken}`)
    .send({
      questionId: qRes.body.data.questions[0].id,
      answerText:
        'Normalization in 1NF, 2NF, and 3NF removes redundancy and update anomalies. Primary keys uniquely identify rows while foreign keys maintain referential integrity.',
      inputMode: 'voice',
      responseTimeSec: 20,
      voiceMetadata: { durationSec: 18, wordsPerMinute: 120, fillerWordCount: 0 },
    });

  const evalAndroidRes = await request(app)
    .post(`/api/interviews/${androidInterviewId}/evaluate`)
    .set('Authorization', `Bearer ${studentAAndroidToken}`)
    .send({ engine: 'local' });
  assert.equal(evalAndroidRes.status, 200);

  // Web checks dashboard stats & history — sees BOTH Web and Android sessions!
  const webProfileRes = await request(app)
    .get('/api/users/profile')
    .set('Authorization', `Bearer ${studentAWebToken}`)
    .set('X-Client-Platform', 'web');
  assert.equal(webProfileRes.status, 200);
  assert.equal(webProfileRes.body.data.stats.totalInterviews, 2);
  assert.equal(webProfileRes.body.data.stats.completedInterviews, 2);
  assert.ok(typeof webProfileRes.body.data.stats.recentAverageScore === 'number');
});

test('E2E 9: Strict Security & User-Level Data Isolation between Student A and Student B', async () => {
  const regB = await request(app).post('/api/auth/register').send({
    fullName: 'Vikram Rao',
    email: 'vikram.mca@example.com',
    password: 'Password456',
  });
  assert.equal(regB.status, 201);
  studentBToken = regB.body.data.token;

  // Student B cannot access Student A's interview details, questions, or report
  const stealInterview = await request(app)
    .get(`/api/interviews/${webInterviewId}`)
    .set('Authorization', `Bearer ${studentBToken}`);
  assert.equal(stealInterview.status, 404);

  const stealQuestions = await request(app)
    .get(`/api/interviews/${webInterviewId}/questions`)
    .set('Authorization', `Bearer ${studentBToken}`);
  assert.equal(stealQuestions.status, 404);

  const stealReportById = await request(app)
    .get(`/api/reports/${webReportId}`)
    .set('Authorization', `Bearer ${studentBToken}`);
  assert.equal(stealReportById.status, 404);

  const stealReportByInterview = await request(app)
    .get(`/api/reports/interview/${webInterviewId}`)
    .set('Authorization', `Bearer ${studentBToken}`);
  assert.equal(stealReportByInterview.status, 404);

  // Student B's own history and reports must be completely empty
  const histB = await request(app)
    .get('/api/interviews/history')
    .set('Authorization', `Bearer ${studentBToken}`);
  assert.equal(histB.status, 200);
  assert.equal(histB.body.data.interviews.length, 0);

  // Tampered JWT is rejected with 401
  const tamperedRes = await request(app)
    .get('/api/users/profile')
    .set('Authorization', 'Bearer tampered.invalid.jwt');
  assert.equal(tamperedRes.status, 401);
  assert.equal(tamperedRes.body.error.code, 'AUTH_TOKEN_INVALID');

  // Verify Mongoose connection is still healthy
  assert.equal(mongoose.connection.readyState, 1);
});

test('E2E 10: Idempotent MongoDB question_bank seeding and 10/20/50/100 random non-repeating selection', async () => {
  const { seedQuestionBank } = require('../src/services/questionBankSeed.service');

  const firstSeed = await seedQuestionBank();
  assert.equal(firstSeed.totalInDb, 1100);

  // Re-running seeder must insert 0 duplicates and keep totalInDb at 1100
  const secondSeed = await seedQuestionBank();
  assert.equal(secondSeed.inserted, 0);
  assert.equal(secondSeed.totalInDb, 1100);

  // Verify 10, 20, 50, and 100 question selections via real API
  const seenInFirst10 = new Set();
  for (const count of [10, 20, 50, 100]) {
    const startRes = await request(app)
      .post('/api/interviews/start')
      .set('Authorization', `Bearer ${studentBToken}`)
      .send({
        jobRoleSlug: 'java-developer',
        difficulty: 'medium',
        interviewType: 'mixed',
        mode: 'voice',
        totalQuestions: count,
      });
    assert.equal(startRes.status, 201);
    const id = startRes.body.data.interview.id;

    const genRes = await request(app)
      .post(`/api/interviews/${id}/questions/generate`)
      .set('Authorization', `Bearer ${studentBToken}`)
      .send({ count, engine: 'local' });
    assert.equal(genRes.status, 201);
    assert.equal(genRes.body.data.questions.length, count);

    const uniquePrompts = new Set(genRes.body.data.questions.map((q) => q.prompt));
    assert.equal(uniquePrompts.size, count);

    if (count === 10) {
      genRes.body.data.questions.forEach((q) => seenInFirst10.add(q.prompt));
    } else if (count === 20) {
      // Because 90 unused questions remained, the 20-question session must avoid all 10 recently used prompts
      const overlap = genRes.body.data.questions.filter((q) => seenInFirst10.has(q.prompt));
      assert.equal(overlap.length, 0);
    }
  }
});
