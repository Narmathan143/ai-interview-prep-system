process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const createApp = require('../src/app');
const { env } = require('../src/config/env');
const { isValidMongoUri, classifyMongoError, connectDatabase } = require('../src/config/db');
const User = require('../src/models/User.model');
const Interview = require('../src/models/Interview.model');
const Question = require('../src/models/Question.model');
const Answer = require('../src/models/Answer.model');
const Report = require('../src/models/Report.model');
const authService = require('../src/services/auth.service');
const openaiClient = require('../src/services/openaiClient.service');
const aiQuestionService = require('../src/services/aiQuestion.service');
const aiEvaluationService = require('../src/services/aiEvaluation.service');
const speechToTextService = require('../src/services/speechToText.service');
const textToSpeechService = require('../src/services/textToSpeech.service');
const {
  QUESTION_BANK,
  QUESTION_BANKS_BY_ROLE,
  getRoleQuestionStats,
  selectPredefinedQuestions,
} = require('../src/config/questionBank');
const { JOB_ROLES } = require('../src/config/jobRoles');
const { EXPECTED_CATEGORY_COUNTS } = require('../src/config/questionBanks/questionBuilder');
const localEvaluationService = require('../src/services/localEvaluation.service');

const app = createApp();

test('GET / returns API metadata', async () => {
  const res = await request(app).get('/');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.healthEndpoint, '/api/health');
});

test('GET /api/health returns database, auth, and OpenAI diagnostics without exposing secrets', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.ok(['ok', 'degraded'].includes(res.body.status));
  assert.ok(res.body.services.database);
  assert.equal(typeof res.body.services.database.pingOk, 'boolean');
  assert.ok(res.body.services.auth);
  assert.ok(res.body.services.openai);
  assert.equal(res.body.services.openai.apiKey, undefined);
});

test('MongoDB Atlas URI validator and error classifier handle invalid URIs, auth, and whitelist errors', async () => {
  assert.equal(isValidMongoUri('mongodb+srv://user:pass@cluster0.mongodb.net/ai_interview'), true);
  assert.equal(isValidMongoUri('mongodb://localhost:27017/ai_interview'), true);
  assert.equal(isValidMongoUri('https://example.com'), false);

  const authClassified = classifyMongoError({ code: 8000, message: 'bad auth : authentication failed' });
  assert.equal(authClassified.category, 'AUTHENTICATION_FAILED');

  const networkClassified = classifyMongoError({
    name: 'MongooseServerSelectionError',
    message: 'Could not connect to any servers in your MongoDB Atlas cluster. IP whitelist',
  });
  assert.equal(networkClassified.category, 'NETWORK_OR_IP_WHITELIST');

  await assert.rejects(() => connectDatabase('invalid://uri'), (err) => {
    assert.equal(err.name, 'MongoParseError');
    return true;
  });
});

test('GET /api/job-roles returns available job roles and supports filtering', async () => {
  const allRes = await request(app).get('/api/job-roles');
  assert.equal(allRes.status, 200);
  assert.equal(allRes.body.success, true);
  assert.ok(allRes.body.data.count >= 5);

  const searchRes = await request(app).get('/api/job-roles?search=kotlin');
  assert.equal(searchRes.status, 200);
  assert.equal(searchRes.body.data.count, 1);
  assert.equal(searchRes.body.data.jobRoles[0].slug, 'android-developer');

  const slugRes = await request(app).get('/api/job-roles/full-stack-developer');
  assert.equal(slugRes.status, 200);
  assert.equal(slugRes.body.data.jobRole.slug, 'full-stack-developer');

  const missingRes = await request(app).get('/api/job-roles/does-not-exist');
  assert.equal(missingRes.status, 404);
  assert.equal(missingRes.body.error.code, 'JOB_ROLE_NOT_FOUND');
});

test('Unknown route returns 404 JSON error and malformed JSON returns 400 INVALID_JSON', async () => {
  const notFoundRes = await request(app).get('/api/unknown-endpoint');
  assert.equal(notFoundRes.status, 404);
  assert.equal(notFoundRes.body.success, false);
  assert.equal(notFoundRes.body.error.code, 'ROUTE_NOT_FOUND');

  const badJsonRes = await request(app)
    .post('/api/auth/login')
    .set('Content-Type', 'application/json')
    .send('{"email": "broken-json"');
  assert.equal(badJsonRes.status, 400);
  assert.equal(badJsonRes.body.error.code, 'INVALID_JSON');
});

test('Auth validation rejects invalid register and login payloads', async () => {
  const regRes = await request(app).post('/api/auth/register').send({
    fullName: 'A',
    email: 'invalid-email',
    password: 'short',
  });
  assert.equal(regRes.status, 400);
  assert.equal(regRes.body.error.code, 'VALIDATION_ERROR');
  assert.ok(regRes.body.error.details.length >= 3);

  const loginRes = await request(app).post('/api/auth/login').send({
    email: 'not-an-email',
  });
  assert.equal(loginRes.status, 400);
  assert.equal(loginRes.body.error.code, 'VALIDATION_ERROR');
});

test('Database-backed auth route returns 503 when MongoDB is not connected', async () => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  const registerRes = await request(app).post('/api/auth/register').send({
    fullName: 'Test Student',
    email: 'student@example.com',
    password: 'Password123',
  });
  assert.equal(registerRes.status, 503);
  assert.equal(registerRes.body.error.code, 'DATABASE_NOT_CONNECTED');
});

test('Protected interview, report, profile, and voice endpoints reject unauthenticated requests', async () => {
  const endpoints = [
    { method: 'get', path: '/api/users/profile' },
    { method: 'post', path: '/api/interviews/start' },
    { method: 'get', path: '/api/interviews/history' },
    { method: 'get', path: '/api/reports' },
    { method: 'get', path: '/api/voice/status' },
    { method: 'post', path: '/api/voice/transcribe' },
    { method: 'post', path: '/api/voice/speak' },
  ];

  for (const ep of endpoints) {
    const res = await request(app)[ep.method](ep.path);
    assert.ok(
      [401, 503].includes(res.status),
      `Expected 401 or 503 for ${ep.method.toUpperCase()} ${ep.path}, got ${res.status}`
    );
    assert.equal(res.body.success, false);
  }
});

test('AI Question Generation validator enforces structure, deduplication, and rejects malformed AI output', () => {
  const valid = aiQuestionService.validateGeneratedQuestionsResponse(
    {
      questions: [
        {
          prompt: 'How does the Node.js event loop handle asynchronous I/O operations?',
          category: 'technical',
          difficulty: 'medium',
          topic: 'Node.js Event Loop',
          expectedKeyPoints: ['Non-blocking I/O', 'Call stack and callback queue'],
          suggestedTimeLimitSec: 120,
        },
        {
          // Duplicate prompt should be filtered out
          prompt: 'How does the Node.js event loop handle asynchronous I/O operations?',
          category: 'technical',
        },
        {
          prompt: 'Explain the difference between JWT authentication and server-side sessions.',
          category: 'technical',
          difficulty: 'medium',
          topic: 'Authentication',
          expectedKeyPoints: ['Stateless tokens', 'Signature verification'],
          suggestedTimeLimitSec: 150,
        },
      ],
    },
    { expectedCount: 2, defaultDifficulty: 'medium', defaultTopic: 'Backend' }
  );

  assert.equal(valid.length, 2);
  assert.equal(valid[0].order, 1);
  assert.equal(valid[1].order, 2);

  assert.throws(
    () => aiQuestionService.validateGeneratedQuestionsResponse({ questions: [{ prompt: 'Too short' }] }),
    (err) => err.statusCode === 502 && err.code === 'AI_RESPONSE_VALIDATION_ERROR'
  );
});

test('AI Answer Evaluation validator enforces technicalKnowledge, relevance, clarity, problemSolving, weaknesses, suggestions, and improvedAnswer', () => {
  const validEval = aiEvaluationService.validateEvaluationResponse({
    scores: {
      overallScore: 82,
      technicalKnowledge: 85,
      relevance: 88,
      clarity: 78,
      problemSolving: 80,
      confidenceScore: 76,
    },
    feedback: 'Clear explanation of MongoDB indexing with accurate trade-offs.',
    strengths: ['Explained B-tree index lookup speed', 'Mentioned write overhead'],
    weaknesses: ['Did not mention compound index prefix ordering'],
    suggestions: ['Include a concrete compound index example for user queries'],
    improvedAnswer:
      'MongoDB uses B-tree indexes to speed up read queries while adding slight write and storage overhead. Compound indexes follow the ESR rule and left-prefix matching.',
  });

  assert.equal(validEval.scores.technicalKnowledge, 85);
  assert.equal(validEval.scores.relevance, 88);
  assert.equal(validEval.scores.clarity, 78);
  assert.equal(validEval.scores.problemSolving, 80);
  assert.equal(validEval.weaknesses.length, 1);
  assert.equal(validEval.suggestions.length, 1);
  assert.ok(validEval.improvedAnswer.length > 20);

  // Reject out-of-range score
  assert.throws(
    () =>
      aiEvaluationService.validateEvaluationResponse({
        scores: {
          technicalKnowledge: 150,
          relevance: 80,
          clarity: 80,
          problemSolving: 80,
        },
        feedback: 'Some valid feedback text here.',
        improvedAnswer: 'Some valid improved answer text here.',
      }),
    (err) => err.statusCode === 502 && err.code === 'AI_RESPONSE_VALIDATION_ERROR'
  );

  // Reject missing improvedAnswer
  assert.throws(
    () =>
      aiEvaluationService.validateEvaluationResponse({
        scores: {
          technicalKnowledge: 80,
          relevance: 80,
          clarity: 80,
          problemSolving: 80,
        },
        feedback: 'Some valid feedback text here.',
      }),
    (err) => err.statusCode === 502 && err.code === 'AI_RESPONSE_VALIDATION_ERROR'
  );
});

test('Speech-to-Text and Text-to-Speech services validate inputs and compute transcript metrics', async () => {
  const metrics = speechToTextService.analyzeTranscriptMetrics(
    'Um I actually built a REST API using Node.js and Express with MongoDB Atlas.',
    10
  );
  assert.equal(metrics.wordCount, 14);
  assert.equal(metrics.fillerWordCount, 2);
  assert.equal(metrics.wordsPerMinute, 84);

  assert.throws(
    () =>
      speechToTextService.validateAudioInput({
        buffer: Buffer.from('not-audio'),
        mimeType: 'application/pdf',
        originalName: 'doc.pdf',
      }),
    (err) => err.statusCode === 400 && err.code === 'UNSUPPORTED_AUDIO_FORMAT'
  );

  const ttsValidated = textToSpeechService.validateTtsInput({
    text: 'Tell me about a challenging backend bug you resolved.',
    voice: 'nova',
    format: 'mp3',
    speed: 1.0,
  });
  assert.equal(ttsValidated.contentType, 'audio/mpeg');
  assert.equal(ttsValidated.voice, 'nova');

  assert.throws(
    () => textToSpeechService.validateTtsInput({ text: 'Hello', voice: 'unknown-voice' }),
    (err) => err.statusCode === 400 && err.code === 'INVALID_TTS_VOICE'
  );

  if (!openaiClient.isConfigured()) {
    await assert.rejects(
      () =>
        speechToTextService.transcribeAudioBuffer({
          buffer: Buffer.from('fake-webm-bytes'),
          mimeType: 'audio/webm',
          originalName: 'answer.webm',
        }),
      (err) => err.statusCode === 503 && err.code === 'AI_SERVICE_NOT_CONFIGURED'
    );

    await assert.rejects(
      () => textToSpeechService.synthesizeSpeech('Welcome to your mock interview.'),
      (err) => err.statusCode === 503 && err.code === 'AI_SERVICE_NOT_CONFIGURED'
    );
  }
});

test('AI services return 503 when OPENAI_API_KEY is not configured (no dummy responses)', async () => {
  if (openaiClient.isConfigured()) {
    return;
  }

  await assert.rejects(
    () =>
      aiQuestionService.generateInterviewQuestions({
        jobRoleTitle: 'Backend Developer',
        interviewType: 'technical',
        difficulty: 'medium',
        count: 3,
      }),
    (err) => err.statusCode === 503 && err.code === 'AI_SERVICE_NOT_CONFIGURED'
  );

  await assert.rejects(
    () =>
      aiEvaluationService.evaluateAnswer({
        jobRoleTitle: 'Backend Developer',
        difficulty: 'medium',
        questionPrompt: 'What is middleware in Express.js?',
        answerText: 'Middleware functions run during the request-response cycle.',
      }),
    (err) => err.statusCode === 503 && err.code === 'AI_SERVICE_NOT_CONFIGURED'
  );
});

test('Mongoose schemas validate all relationships, virtuals, and evaluation fields', async () => {
  const userId = new mongoose.Types.ObjectId();
  const interviewId = new mongoose.Types.ObjectId();
  const questionId = new mongoose.Types.ObjectId();

  assert.ok(User.schema.virtuals.interviews);
  assert.ok(User.schema.virtuals.reports);
  assert.ok(Interview.schema.virtuals.questions);
  assert.ok(Interview.schema.virtuals.answers);
  assert.ok(Question.schema.virtuals.answer);

  const user = new User({
    _id: userId,
    fullName: 'Priya Sharma',
    email: 'priya@example.com',
    password: 'Password123',
    skills: ['Node.js', 'Kotlin'],
  });
  await user.validate();
  const serializedUser = user.toJSON();
  assert.equal(serializedUser.password, undefined);

  const interview = new Interview({
    _id: interviewId,
    user: userId,
    jobRoleSlug: 'full-stack-developer',
    jobRoleTitle: 'Full-Stack Software Developer',
    mode: 'voice',
    clientPlatform: 'android',
    totalQuestions: 5,
  });
  await interview.validate();

  const question = new Question({
    _id: questionId,
    interview: interviewId,
    user: userId,
    order: 1,
    prompt: 'Explain how JWT authentication works across Web and Android clients.',
    category: 'technical',
    difficulty: 'medium',
  });
  await question.validate();

  const answer = new Answer({
    interview: interviewId,
    question: questionId,
    user: userId,
    answerText: 'JWT stores signed claims in a compact token sent via Authorization Bearer headers.',
    inputMode: 'voice',
    voiceMetadata: {
      durationSec: 42,
      wordsPerMinute: 128,
      fillerWordCount: 1,
      transcriptionConfidence: 0.96,
    },
    evaluation: {
      isEvaluated: true,
      overallScore: 86,
      technicalKnowledge: 88,
      relevance: 90,
      clarity: 82,
      problemSolving: 84,
      strengths: ['Clear explanation'],
      weaknesses: ['Could mention refresh token rotation'],
      suggestions: ['Explain token expiration strategy'],
      improvedAnswer: 'JWT is a stateless signed token sent in Authorization Bearer headers with short expiry.',
    },
  });
  await answer.validate();

  const report = new Report({
    interview: interviewId,
    user: userId,
    overallScore: 86,
    readinessLevel: 'strong_candidate',
    categoryScores: {
      technicalKnowledge: 88,
      relevance: 90,
      clarity: 82,
      problemSolving: 84,
      confidence: 80,
    },
    summary: 'Strong conceptual understanding with clear spoken delivery.',
    strengths: ['Strong API security knowledge'],
    weaknesses: ['Discuss edge cases in more depth'],
    suggestions: ['Practice token revocation scenarios'],
    questionsTotal: 5,
    questionsAnswered: 5,
  });
  await report.validate();
});

test('bcryptjs password comparison and JWT signing work accurately', async () => {
  const rawPassword = 'SecurePassword123';
  const hashed = await bcrypt.hash(rawPassword, 10);
  const user = new User({
    fullName: 'Arjun Verma',
    email: 'arjun@example.com',
    password: hashed,
  });

  assert.equal(await user.comparePassword(rawPassword), true);
  assert.equal(await user.comparePassword('WrongPassword123'), false);

  const previousSecret = env.jwtSecret;
  env.jwtSecret = 'unit-test-only-ephemeral-secret';
  try {
    const token = authService.signAccessToken(user);
    const decoded = jwt.verify(token, env.jwtSecret);
    assert.equal(decoded.sub, user._id.toString());
    assert.equal(decoded.email, 'arjun@example.com');
    assert.equal(decoded.role, 'student');
  } finally {
    env.jwtSecret = previousSecret;
  }
});

test('Web frontend HTML and static assets are served cleanly while API root preserves JSON', async () => {
  const htmlRes = await request(app).get('/').set('Accept', 'text/html');
  assert.equal(htmlRes.status, 200);
  assert.ok(htmlRes.headers['content-type'].includes('text/html'));
  assert.ok(htmlRes.text.includes('AI Interview Preparation System'));

  const cssRes = await request(app).get('/css/styles.css');
  assert.equal(cssRes.status, 200);
  assert.ok(cssRes.headers['content-type'].includes('text/css'));

  const jsRes = await request(app).get('/js/app.js');
  assert.equal(jsRes.status, 200);
  assert.ok(jsRes.headers['content-type'].includes('javascript'));
});

test('Predefined question bank has 100 unique questions per role with exact category and difficulty distribution', () => {
  const globalSet = new Set();

  for (const role of JOB_ROLES) {
    const bank = QUESTION_BANKS_BY_ROLE[role.slug];
    assert.ok(Array.isArray(bank), `Missing question bank for ${role.slug}`);
    assert.equal(bank.length, 100, `Expected 100 questions for ${role.slug}, got ${bank.length}`);

    const stats = getRoleQuestionStats(role.slug);
    for (const [cat, expected] of Object.entries(EXPECTED_CATEGORY_COUNTS)) {
      assert.equal(stats.categories[cat], expected, `${role.slug} category ${cat} mismatch`);
    }
    assert.ok(stats.difficulties.easy > 0 && stats.difficulties.medium > 0 && stats.difficulties.hard > 0);

    for (const q of bank) {
      const normalized = q.prompt.trim().toLowerCase();
      assert.equal(globalSet.has(normalized), false, `Duplicate prompt detected: ${q.prompt}`);
      globalSet.add(normalized);
      assert.ok(q.expectedKeyPoints.length >= 3);
      assert.ok(q.keywords.length >= 5);
    }
  }

  assert.equal(QUESTION_BANK.length, JOB_ROLES.length * 100);
  assert.equal(globalSet.size, JOB_ROLES.length * 100);

  for (const count of [10, 20, 50, 100]) {
    const selected = selectPredefinedQuestions({
      jobRoleSlug: 'full-stack-developer',
      difficulty: 'medium',
      interviewType: 'mixed',
      count,
    });
    assert.equal(selected.aiModel, 'predefined-bank-v2');
    assert.equal(selected.questions.length, count);
    const uniqueSelected = new Set(selected.questions.map((q) => q.prompt));
    assert.equal(uniqueSelected.size, count);
  }
});

test('Local rule-based evaluator scores detailed answers higher than weak answers and builds reports', () => {
  const question = selectPredefinedQuestions({
    jobRoleSlug: 'full-stack-developer',
    difficulty: 'medium',
    interviewType: 'technical',
    count: 1,
  }).questions[0];

  const strongAnswerText = `In my project, I approach this systematically because ${question.expectedKeyPoints.join('. Additionally, ')}. For example, we test edge cases, optimize performance, and enforce security trade-offs carefully.`;
  const strongEval = localEvaluationService.evaluateAnswer({
    jobRoleTitle: 'Full-Stack Software Developer',
    difficulty: 'medium',
    questionPrompt: question.prompt,
    expectedKeyPoints: question.expectedKeyPoints,
    answerText: strongAnswerText,
    inputMode: 'voice',
    voiceMetadata: { wordsPerMinute: 130, fillerWordCount: 0 },
  });

  const weakEval = localEvaluationService.evaluateAnswer({
    jobRoleTitle: 'Full-Stack Software Developer',
    difficulty: 'medium',
    questionPrompt: question.prompt,
    expectedKeyPoints: question.expectedKeyPoints,
    answerText: 'Um like it uses tokens.',
    inputMode: 'voice',
    voiceMetadata: { wordsPerMinute: 60, fillerWordCount: 2 },
  });

  assert.ok(strongEval.overallScore > weakEval.overallScore + 25);
  assert.equal(strongEval.aiModel, 'local-rule-based-v1');
  assert.ok(strongEval.strengths.length > 0);
  assert.ok(weakEval.weaknesses.length > 0);
  assert.ok(weakEval.suggestions.length > 0);
  assert.ok(strongEval.improvedAnswer.length > 20);

  const reportSummary = localEvaluationService.generateInterviewReportSummary({
    jobRoleTitle: 'Full-Stack Software Developer',
    interviewType: 'technical',
    difficulty: 'medium',
    overallScore: strongEval.overallScore,
    categoryScores: {
      technicalKnowledge: strongEval.technicalKnowledge,
      relevance: strongEval.relevance,
      clarity: strongEval.clarity,
      problemSolving: strongEval.problemSolving,
    },
    evaluatedItems: [{ order: 1, prompt: question.prompt, answered: true, score: strongEval.overallScore }],
  });

  assert.equal(reportSummary.aiModel, 'local-rule-based-v1');
  assert.ok(reportSummary.summary.length > 30);
  assert.ok(reportSummary.suggestions.length > 0);
});

test('Production hardening strips NoSQL operator injection keys and permits same-origin HTTPS requests', async () => {
  const { sanitizeObjectInPlace } = require('../src/middleware/sanitize.middleware');

  const dirtyPayload = {
    email: { $ne: '' },
    nested: { 'user.role': 'admin', safe: 'ok', $where: '1==1' },
  };
  sanitizeObjectInPlace(dirtyPayload);
  assert.deepEqual(dirtyPayload.email, {});
  assert.equal(dirtyPayload.nested.safe, 'ok');
  assert.equal(dirtyPayload.nested.$where, undefined);
  assert.equal(dirtyPayload.nested['user.role'], undefined);

  // Same-origin HTTPS request (as sent by Render / production web browsers) is permitted
  const sameOriginRes = await request(app)
    .get('/api/job-roles')
    .set('Host', 'ai-interview-prep.onrender.com')
    .set('X-Forwarded-Proto', 'https')
    .set('Origin', 'https://ai-interview-prep.onrender.com');
  assert.equal(sameOriginRes.status, 200);
  assert.equal(sameOriginRes.headers['access-control-allow-origin'], 'https://ai-interview-prep.onrender.com');
});
