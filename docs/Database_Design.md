# Database Design Documentation

**Project:** AI Interview Preparation System – Advanced Voice-Based Version  
**Database Engine:** MongoDB (MongoDB Atlas via Mongoose ODM `v9.13.1`)

---

## 1. Overview

The database is modeled as five normalized, cross-referenced MongoDB collections managed by Mongoose schemas in `backend/src/models/`:

1. **`users`** (`User.model.js`) — Student account credentials, target role, education, skills, and preferred interview mode.
2. **`interviews`** (`Interview.model.js`) — Mock interview session configuration, platform origin (`web`/`android`), lifecycle status, and linked report reference.
3. **`questions`** (`Question.model.js`) — Ordered interview prompts generated or loaded from the predefined bank for a specific interview session.
4. **`answers`** (`Answer.model.js`) — Candidate responses (voice transcripts or manual text), speech delivery metrics, and structured rule-based or AI evaluation scores.
5. **`reports`** (`Report.model.js`) — Aggregated final interview assessment, category averages, voice summary, executive summary, strengths, weaknesses, suggestions, and per-question breakdown.

All schemas enable `timestamps: true` (`createdAt`, `updatedAt`) and custom `toJSON` transforms that map `_id` to string `id` and strip internal fields (`__v`, and `password` on `User`).

---

## 2. Collection Schemas & Field Specifications

### 2.1 Collection: `users` (`User.model.js`)

| Field | Type | Required | Constraints / Default | Description |
| --- | --- | --- | --- | --- |
| `_id` | `ObjectId` | Auto | Primary Key | Unique user identifier |
| `fullName` | `String` | Yes | `trim`, length `2–100` | Student full name |
| `email` | `String` | Yes | `unique`, `lowercase`, `trim`, regex, **indexed** | Login identifier |
| `password` | `String` | Yes | min `8`, `select: false`, `bcryptjs` (12 salt rounds) | Hashed password (never serialized to JSON) |
| `role` | `String` | No | Enum: `student`, `admin`; default `student` | Role-based access control |
| `targetRole` | `String` | No | max `100`; default `full-stack-developer` | Preferred interview job role slug |
| `experienceLevel` | `String` | No | Enum: `fresher`, `intern`, `junior`, `mid`, `senior`; default `fresher` | Candidate experience tier |
| `skills` | `[String]` | No | default `[]` | Technical skill tags |
| `education` | `Embedded` | No | `{ degree, institution, graduationYear (1980–2100) }` | Academic profile details |
| `phone` | `String` | No | max `25`; default `""` | Optional contact number |
| `bio` | `String` | No | max `500`; default `""` | Candidate career bio |
| `preferredMode` | `String` | No | Enum: `voice`, `text`; default `voice` | Default interview input mode |
| `isActive` | `Boolean` | No | default `true` | Account active flag |
| `lastLoginAt` | `Date` | No | default `null` | Last authenticated login timestamp |
| `createdAt` / `updatedAt` | `Date` | Auto | Mongoose timestamps | Audit timestamps |

**Virtual Relations:** `interviews` (`Interview.user`), `reports` (`Report.user`).  
**Hooks & Methods:** `pre('save')` hashes `password` using `bcryptjs` (12 rounds); `comparePassword(candidatePassword)` verifies login credentials.

---

### 2.2 Collection: `interviews` (`Interview.model.js`)

| Field | Type | Required | Constraints / Default | Description |
| --- | --- | --- | --- | --- |
| `_id` | `ObjectId` | Auto | Primary Key | Unique interview session identifier |
| `user` | `ObjectId` | Yes | Ref `User`, **indexed** | Owner student reference |
| `jobRoleSlug` | `String` | Yes | `lowercase`, **indexed** | Selected job role identifier |
| `jobRoleTitle` | `String` | Yes | max `120` | Human-readable role title |
| `interviewType` | `String` | No | Enum: `technical`, `behavioral`, `mixed`, `hr`; default `mixed` | Focus category |
| `difficulty` | `String` | No | Enum: `easy`, `medium`, `hard`; default `medium` | Difficulty tier (Android maps Beginner/Intermediate/Advanced) |
| `mode` | `String` | No | Enum: `voice`, `text`; default `voice` | Interview interaction mode |
| `clientPlatform` | `String` | No | Enum: `web`, `android`, `unknown`; default `unknown` | Originating client platform |
| `totalQuestions` | `Number` | No | `1–15`; default `5` | Target number of questions |
| `customSkills` | `[String]` | No | default `[]` | Role skills associated with session |
| `status` | `String` | No | Enum: `created`, `in_progress`, `completed`, `abandoned`; default `in_progress`, **indexed** | Session lifecycle state |
| `startedAt` | `Date` | No | default `Date.now` | Session start time |
| `completedAt` | `Date` | No | default `null` | Completion timestamp |
| `report` | `ObjectId` | No | Ref `Report`, default `null` | Generated final report reference |
| `overallScore` | `Number` | No | `0–100`, default `null` | Cached overall score for fast history listing |

**Indexes:** `{ user: 1, createdAt: -1 }` (compound index for paginated student history).  
**Virtual Relations:** `questions` (`Question.interview`), `answers` (`Answer.interview`).

---

### 2.3 Collection: `questions` (`Question.model.js`)

| Field | Type | Required | Constraints / Default | Description |
| --- | --- | --- | --- | --- |
| `_id` | `ObjectId` | Auto | Primary Key | Unique question identifier |
| `interview` | `ObjectId` | Yes | Ref `Interview`, **indexed** | Parent interview session |
| `user` | `ObjectId` | Yes | Ref `User`, **indexed** | Owner student reference for direct authorization checks |
| `order` | `Number` | Yes | min `1` | 1-based sequence position in session |
| `prompt` | `String` | Yes | max `2000` | Interview question prompt |
| `category` | `String` | No | Enum: `technical`, `behavioral`, `hr`, `system_design`, `problem_solving`, `general` | Question category |
| `difficulty` | `String` | No | Enum: `easy`, `medium`, `hard`; default `medium` | Question difficulty |
| `topic` | `String` | No | max `120` | Core topic tested |
| `expectedKeyPoints` | `[String]` | No | default `[]` | Reference points used by rule-based and AI evaluators |
| `suggestedTimeLimitSec` | `Number` | No | `30–600`; default `120` | Recommended spoken answer time |
| `aiModel` | `String` | No | default `null` | Provenance (`predefined-bank-v1` or OpenAI model name) |

**Indexes:** `{ interview: 1, order: 1 }` (**unique** compound index).  
**Virtual Relations:** `answer` (`Answer.question`, `justOne: true`).

---

### 2.4 Collection: `answers` (`Answer.model.js`)

| Field | Type | Required | Constraints / Default | Description |
| --- | --- | --- | --- | --- |
| `_id` | `ObjectId` | Auto | Primary Key | Unique answer identifier |
| `interview` | `ObjectId` | Yes | Ref `Interview`, **indexed** | Parent interview session |
| `question` | `ObjectId` | Yes | Ref `Question`, **indexed** | Answered question |
| `user` | `ObjectId` | Yes | Ref `User`, **indexed** | Owner student reference |
| `answerText` | `String` | Yes | length `1–10000` | Candidate answer or voice transcript |
| `inputMode` | `String` | No | Enum: `voice`, `text`; default `voice` | Capture channel |
| `voiceMetadata` | `Embedded` | No | `{ audioUrl, durationSec, wordsPerMinute, fillerWordCount, pauseCount, transcriptionConfidence }` | Spoken delivery metrics |
| `responseTimeSec` | `Number` | No | min `0`, default `null` | Elapsed seconds spent on question |
| `evaluation` | `Embedded` | No | Structured evaluation object (see below) | Rule-based or AI evaluation results |

**Embedded `evaluation` Subdocument Fields:**
- `isEvaluated` (`Boolean`, default `false`)
- `overallScore`, `technicalKnowledge`, `technicalAccuracy`, `relevance`, `clarity`, `communicationClarity`, `problemSolving`, `confidenceScore` (`Number`, `0–100`)
- `feedback` (`String`), `strengths` (`[String]`), `weaknesses` (`[String]`), `matchedKeywords` (`[String]`), `missingKeywords` (`[String]`), `suggestions` (`[String]`), `improvements` (`[String]`), `improvedAnswer` (`String`), `idealAnswerSummary` (`String`)
- `evaluatedAt` (`Date`), `aiModel` (`String`, e.g., `local-rule-based-v1`)

**Indexes:** `{ interview: 1, question: 1 }` (**unique** compound index — upserts allow editing an answer prior to interview completion).

---

### 2.5 Collection: `reports` (`Report.model.js`)

| Field | Type | Required | Constraints / Default | Description |
| --- | --- | --- | --- | --- |
| `_id` | `ObjectId` | Auto | Primary Key | Unique report identifier |
| `interview` | `ObjectId` | Yes | Ref `Interview`, **unique**, **indexed** | One-to-one link to completed interview |
| `user` | `ObjectId` | Yes | Ref `User`, **indexed** | Owner student reference |
| `overallScore` | `Number` | Yes | `0–100` | Weighted average score across evaluated answers |
| `readinessLevel` | `String` | Yes | Enum: `needs_improvement` (<50), `developing` (50–69), `interview_ready` (70–84), `strong_candidate` (85+) | Derived readiness band |
| `categoryScores` | `Embedded` | No | `{ technicalKnowledge, technicalAccuracy, relevance, clarity, communicationClarity, problemSolving, confidence }` | Dimension averages (`0–100`) |
| `voiceSummary` | `Embedded` | No | `{ averageDurationSec, averageWordsPerMinute, totalFillerWords }` | Aggregated spoken delivery summary |
| `summary` | `String` | Yes | `trim` | Executive summary text |
| `strengths` / `weaknesses` / `areasForImprovement` / `suggestions` / `recommendations` | `[String]` | No | default `[]` | Actionable qualitative report sections |
| `questionBreakdown` | `[Embedded]` | No | `[{ question, answer, questionOrder, prompt, score, feedback }]` | Per-question scorecard |
| `questionsTotal` / `questionsAnswered` | `Number` | Yes | min `0` | Completion counts |
| `aiModel` | `String` | No | default `null` | Evaluation engine (`local-rule-based-v1` or OpenAI model) |
| `generatedAt` | `Date` | No | default `Date.now` | Report generation timestamp |

**Indexes:** `{ interview: 1 }` (unique), `{ user: 1, generatedAt: -1 }` (compound index for report history).

---

## 3. Data Integrity & Multi-Platform Isolation Strategy

- **Cross-Platform Synchronization:** Both Web and Android clients write to and read from the same five collections through the shared Node.js backend. The `clientPlatform` field on `interviews` records whether a session originated on `web` or `android` without fragmenting user history.
- **User-Level Data Isolation:** Every query in `interview.service.js` and `voice.controller.js` scopes lookups by `{ _id: resourceId, user: req.user._id }`. Unauthorized cross-student requests receive `404 Not Found` rather than leaking record existence.
- **Connection Reliability:** `backend/src/config/db.js` configures Mongoose connection pooling (`maxPoolSize: 10`, `minPoolSize: 1`, `serverSelectionTimeoutMS: 10000`), validates URI scheme (`mongodb+srv://` or `mongodb://`), and classifies authentication/IP-whitelist/network errors cleanly without logging credentials.
