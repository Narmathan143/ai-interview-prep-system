# REST API Documentation

**Project:** AI Interview Preparation System – Advanced Voice-Based Version  
**Base URL (Local Development):** `http://localhost:5000` (Web) / `http://10.0.2.2:5000` (Android Emulator)  
**Authentication Scheme:** `Authorization: Bearer <JWT_TOKEN>`  
**Platform Header (Optional):** `X-Client-Platform: web | android`

---

## 1. Standard Response Contracts

### Success Envelope
```json
{
  "success": true,
  "message": "Optional human-readable status message.",
  "data": {}
}
```

### Error Envelope
```json
{
  "success": false,
  "error": {
    "code": "MACHINE_READABLE_ERROR_CODE",
    "message": "Human-readable error explanation.",
    "details": [
      { "field": "password", "message": "Password must be between 8 and 128 characters.", "location": "body" }
    ]
  }
}
```

### Common HTTP Status & Error Codes
| Status | Code | Meaning |
| --- | --- | --- |
| `200` | — | Request succeeded |
| `201` | — | Resource created |
| `400` | `VALIDATION_ERROR`, `INVALID_JSON`, `INVALID_JOB_ROLE`, `INVALID_IDENTIFIER` | Client payload or parameter validation failure |
| `401` | `AUTH_TOKEN_MISSING`, `AUTH_TOKEN_INVALID`, `AUTH_TOKEN_EXPIRED`, `INVALID_CREDENTIALS` | Authentication required or failed |
| `403` | `ACCOUNT_DEACTIVATED`, `CORS_NOT_ALLOWED` | Forbidden action or blocked CORS origin |
| `404` | `ROUTE_NOT_FOUND`, `INTERVIEW_NOT_FOUND`, `QUESTION_NOT_FOUND`, `REPORT_NOT_FOUND` | Resource not found or not owned by user |
| `409` | `EMAIL_ALREADY_REGISTERED`, `QUESTIONS_ALREADY_GENERATED`, `INTERVIEW_ALREADY_COMPLETED` | State or uniqueness conflict |
| `429` | `RATE_LIMIT_EXCEEDED`, `AUTH_RATE_LIMIT_EXCEEDED`, `AI_USAGE_LIMIT_EXCEEDED` | Rate limit threshold exceeded |
| `502` | `AI_RESPONSE_VALIDATION_ERROR`, `AI_UPSTREAM_ERROR` | Upstream OpenAI error or malformed AI output |
| `503` | `DATABASE_NOT_CONNECTED`, `AUTH_NOT_CONFIGURED`, `AI_SERVICE_NOT_CONFIGURED` | Required backend service/credential unavailable |

---

## 2. Health & System Metadata Endpoints

### `GET /`
- **Auth:** Public
- **Behavior:** Returns `web/index.html` when `Accept` header includes `text/html` (browsers); otherwise returns API service metadata JSON (`{ success, service, version, healthEndpoint, webAppUrl }`).

### `GET /api/health`
- **Auth:** Public (excluded from rate limiting)
- **Response (`200 OK`):**
```json
{
  "success": true,
  "status": "ok",
  "timestamp": "2026-12-01T06:00:00.000Z",
  "uptimeSec": 124,
  "environment": "development",
  "services": {
    "database": { "configured": true, "status": "connected", "readyState": 1, "pingOk": true, "latencyMs": 18 },
    "auth": { "configured": true },
    "openai": { "configured": false, "model": "gpt-4o-mini", "transcriptionModel": "whisper-1", "ttsModel": "tts-1" }
  }
}
```

---

## 3. Authentication Endpoints (`/api/auth`)

Rate-limited to **20 requests / 15 minutes** per IP in non-test environments.

### `POST /api/auth/register`
- **Auth:** Public
- **Request Body:**
```json
{
  "fullName": "Priya Sharma",
  "email": "priya@example.com",
  "password": "Password123",
  "targetRole": "full-stack-developer",
  "experienceLevel": "fresher",
  "preferredMode": "voice"
}
```
- **Validation:** `fullName` (2–100 chars), valid `email`, `password` (8–128 chars with at least one letter and one number).
- **Response (`201 Created`):** Returns `{ user, token, tokenType: "Bearer", expiresIn }`.

### `POST /api/auth/login`
- **Auth:** Public
- **Request Body:** `{ "email": "priya@example.com", "password": "Password123" }`
- **Response (`200 OK`):** Returns `{ user, token, tokenType: "Bearer", expiresIn }`.

---

## 4. User Profile Endpoints (`/api/users`)

### `GET /api/users/profile`
- **Auth:** Bearer JWT
- **Response (`200 OK`):** Returns authenticated `user` object (password excluded) and `stats`: `{ totalInterviews, completedInterviews, recentAverageScore }`.

### `PUT /api/users/profile`
- **Auth:** Bearer JWT
- **Request Body (all fields optional):**
```json
{
  "fullName": "Priya Sharma",
  "targetRole": "backend-developer",
  "experienceLevel": "intern",
  "preferredMode": "voice",
  "skills": ["Node.js", "Kotlin", "MongoDB"],
  "bio": "MCA final-year student",
  "education": { "degree": "MCA", "institution": "Example University", "graduationYear": 2026 }
}
```
- **Response (`200 OK`):** Returns updated `{ user }`.

---

## 5. Job Roles Catalog Endpoints (`/api/job-roles`)

### `GET /api/job-roles`
- **Auth:** Public
- **Query Parameters:** `?category=<category>&search=<keyword>`
- **Response (`200 OK`):** Returns `{ count, jobRoles: [...] }` containing all 11 supported roles (`full-stack-developer`, `backend-developer`, `frontend-developer`, `android-developer`, `java-developer`, `python-developer`, `web-developer`, `database-developer`, `data-analyst`, `qa-automation-engineer`, `hr-behavioral-general`).

### `GET /api/job-roles/:slug`
- **Auth:** Public
- **Response (`200 OK`):** Returns `{ jobRole }` or `404 JOB_ROLE_NOT_FOUND`.

---

## 6. Interview, Question, Answer & Evaluation Endpoints (`/api/interviews`)

All endpoints under `/api/interviews` require `Authorization: Bearer <JWT>`.

### `POST /api/interviews/start`
- **Request Body:**
```json
{
  "jobRoleSlug": "java-developer",
  "difficulty": "medium",
  "interviewType": "mixed",
  "mode": "voice",
  "clientPlatform": "android",
  "totalQuestions": 5
}
```
- **Response (`201 Created`):** Returns `{ interview }` with `status: "in_progress"`.

### `POST /api/interviews/:interviewId/questions/generate`
- **Request Body:** `{ "count": 5, "regenerate": false, "engine": "local" }`
  - `engine: "local"` (default) selects role- and difficulty-matched predefined questions from `questionBank.js` without calling OpenAI.
  - `engine: "openai"` invokes `aiQuestion.service.js` (requires `OPENAI_API_KEY`; returns `503 AI_SERVICE_NOT_CONFIGURED` if unconfigured).
- **Response (`201 Created`):** Returns `{ interviewId, engine, questions }`.

### `GET /api/interviews/:interviewId/questions`
- **Response (`200 OK`):** Returns `{ interviewId, questions }` sorted by `order`.

### `POST /api/interviews/:interviewId/answers`
- **Request Body:**
```json
{
  "questionId": "<question_object_id>",
  "answerText": "HashMap computes the key hashCode to locate a bucket index...",
  "inputMode": "voice",
  "responseTimeSec": 34,
  "voiceMetadata": {
    "durationSec": 28,
    "wordsPerMinute": 124,
    "fillerWordCount": 1
  }
}
```
- **Response (`201 Created`):** Upserts and returns `{ answer }`.

### `POST /api/interviews/:interviewId/answers/:answerId/evaluate`
- **Request Body:** `{ "engine": "local" }` (optional; defaults to `"local"`).
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Answer evaluated successfully.",
  "data": {
    "engine": "local",
    "answer": { "...": "persisted Answer with evaluation subdocument" },
    "evaluation": {
      "scores": {
        "overallScore": 84,
        "technicalKnowledge": 86,
        "relevance": 88,
        "clarity": 82,
        "problemSolving": 78,
        "confidenceScore": 84
      },
      "feedback": "Strong response (84/100)...",
      "strengths": ["..."],
      "weaknesses": ["..."],
      "matchedKeywords": ["hashmap", "bucket"],
      "missingKeywords": ["load factor", "resize"],
      "suggestions": ["..."],
      "improvedAnswer": "..."
    }
  }
}
```

### `POST /api/interviews/:interviewId/evaluate`
- **Request Body:** `{ "engine": "local" }` (optional; defaults to `"local"`).
- **Behavior:** Evaluates any unevaluated submitted answers, computes overall & category averages, aggregates voice metrics, persists a `Report` document, and updates `Interview.status = "completed"`.
- **Response (`200 OK`):** Returns `{ interview, report, answers }`.

### `GET /api/interviews/history`
- **Query Parameters:** `?page=1&limit=10&status=completed&jobRoleSlug=java-developer`
- **Response (`200 OK`):** Returns `{ interviews, pagination: { page, limit, total, totalPages } }`.

### `GET /api/interviews/:interviewId`
- **Response (`200 OK`):** Returns full details `{ interview, questions, answers, report }` for the owning student.

---

## 7. Interview Report Endpoints (`/api/reports`)

All endpoints require `Authorization: Bearer <JWT>`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/reports?page=1&limit=10` | Paginated list of generated reports for the authenticated student |
| `GET` | `/api/reports/:reportId` | Retrieve a specific report by report ID (user-scoped) |
| `GET` | `/api/reports/interview/:interviewId` | Retrieve the report linked to a specific interview ID (user-scoped) |

---

## 8. Server-Side Voice Endpoints (`/api/voice` — Prepared for Optional OpenAI Mode)

All endpoints require `Authorization: Bearer <JWT>` and enforce `aiUsageLimiter`. In local/offline mode without `OPENAI_API_KEY`, client-side Web Speech API and Android `TextToSpeech`/`SpeechRecognizer` handle voice directly while `/api/voice/transcribe`, `/api/voice/speak`, and `/api/voice/questions/:questionId/audio` cleanly return `503 AI_SERVICE_NOT_CONFIGURED`.

| Method | Endpoint | Request | Description |
| --- | --- | --- | --- |
| `GET` | `/api/voice/status` | — | Returns supported audio MIME types, max upload MB, TTS voices, and OpenAI configuration state |
| `POST` | `/api/voice/transcribe` | `multipart/form-data` (`audio` file) | Speech-to-text transcription via OpenAI Whisper + speech metrics |
| `POST` | `/api/voice/speak` | `{ text, voice, format, speed }` | Text-to-speech synthesis returning binary audio (`audio/mpeg`, etc.) |
| `GET` | `/api/voice/questions/:questionId/audio` | `?voice=&format=&speed=` | Synthesizes spoken audio for a persisted question owned by the student |
