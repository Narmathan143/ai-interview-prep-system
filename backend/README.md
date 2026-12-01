# AI Interview Preparation System – Backend API

Shared Node.js + Express.js + MongoDB Atlas backend powering both the **Web Frontend (HTML/CSS/JS)** and **Android App (Kotlin)**.

## Features Implemented

- **Secure Student Authentication**: Registration and login using `bcryptjs` password hashing and `JWT` Bearer tokens.
- **Role-Based Interview Setup**: Curated catalog of IT, software engineering, data, QA, and HR job roles.
- **Voice-Ready Data Models**: Mongoose schemas for `User`, `Interview`, `Question`, `Answer` (including voice transcript & speech metrics), and `Report`.
- **OpenAI Service Module**: Production-ready wrapper for question generation, answer evaluation, report synthesis, plus future-ready Whisper STT and TTS helpers (never uses hardcoded keys or dummy AI responses).
- **Security & Validation**: `helmet`, multi-client `cors` (Web origins + native Android requests), rate limiting, `express-validator` request validation, and centralized JSON error handling.

## Folder Structure

```text
backend/
├── .env.example
├── .gitignore
├── package.json
├── README.md
├── src/
│   ├── app.js                     # Express app & middleware pipeline
│   ├── server.js                  # HTTP server bootstrap & graceful shutdown
│   ├── config/
│   │   ├── db.js                  # MongoDB Atlas Mongoose connection
│   │   ├── env.js                 # Environment parsing & startup checks
│   │   └── jobRoles.js            # Job role catalog
│   ├── controllers/               # HTTP request/response handlers
│   ├── middleware/                # JWT auth, DB readiness, validation, errors
│   ├── models/                    # User, Interview, Question, Answer, Report
│   ├── routes/                    # Versioned REST API route definitions
│   ├── services/                  # Auth, Interview, OpenAI client, AI Question/Eval, STT, TTS
│   ├── utils/                     # Custom ApiError class
│   └── validators/                # express-validator request rules
├── scripts/
│   └── verify-db.js               # MongoDB Atlas connection & index check script
└── tests/
    └── backend.test.js            # Automated API, DB, AI & Voice test suite
```

## Prerequisites

- **Node.js** v18+ (tested on Node.js v24)
- **npm** v9+
- **MongoDB Atlas** cluster (free M0 tier works)
- **OpenAI API Key** (required when invoking AI question generation and answer evaluation endpoints)

## Installation & Setup

1. Navigate to the backend directory and install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Create your environment file from the template:
   - **Windows (PowerShell):**
     ```powershell
     Copy-Item .env.example .env
     ```
   - **macOS / Linux:**
     ```bash
     cp .env.example .env
     ```

3. Edit `backend/.env` and fill in your credentials:
   - `MONGODB_URI`: Your MongoDB Atlas connection string.
   - `JWT_SECRET`: A strong random string (generate one via `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`).
   - `OPENAI_API_KEY`: Your OpenAI API key from https://platform.openai.com/api-keys.
   - `CORS_ORIGINS`: Comma-separated URLs of your web frontend (Android Retrofit/OkHttp requests do not send a browser `Origin` header and are allowed automatically).

## MongoDB Atlas Configuration

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a new cluster (e.g., **M0 Free**).
3. Under **Security → Database Access**, add a database user with **Read and write to any database** permissions.
4. Under **Security → Network Access**, click **Add IP Address** and add your current IP (or `0.0.0.0/0` temporarily during college demo/testing).
5. Click **Connect → Drivers → Node.js** and copy the `mongodb+srv://...` connection string.
6. Paste it into `MONGODB_URI` inside `backend/.env`, replacing `<username>`, `<password>`, and adding a database name such as `/ai_interview_db` before `?retryWrites=true`.

## Running the Server

- **Development (auto-reload with nodemon):**
  ```bash
  npm run dev
  ```
- **Production:**
  ```bash
  npm start
  ```
- **Verify MongoDB Atlas Connection & Indexes:**
  ```bash
  npm run verify:db
  ```
- **Run Automated Tests:**
  ```bash
  npm test
  ```

The server starts by default at `http://localhost:5000`.
Verify status at `GET http://localhost:5000/api/health`.

## REST API Endpoints

All protected endpoints require the header:
```http
Authorization: Bearer <your_jwt_token>
```
Optional header for analytics:
```http
X-Client-Platform: web | android
```

### Health & Metadata
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server status, uptime, MongoDB connection state, and OpenAI config status |
| `GET` | `/api/job-roles` | Public | List available job roles (supports `?category=` and `?search=`) |
| `GET` | `/api/job-roles/:slug` | Public | Get details for a specific job role |

### Authentication & User Profile
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new student account and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate student with email/password and return JWT |
| `GET` | `/api/users/profile` | Bearer JWT | Fetch authenticated student profile and interview stats |
| `PUT` | `/api/users/profile` | Bearer JWT | Update profile details (skills, education, targetRole, preferredMode) |

### Interviews, Questions & Answers
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/interviews/start` | Bearer JWT | Start a new voice or text mock interview session |
| `POST` | `/api/interviews/:interviewId/questions/generate` | Bearer JWT | Generate role-specific questions via OpenAI and persist them |
| `GET` | `/api/interviews/:interviewId/questions` | Bearer JWT | Retrieve persisted questions for an interview |
| `POST` | `/api/interviews/:interviewId/answers` | Bearer JWT | Submit/update an answer (text or voice transcript + voice metrics) |
| `POST` | `/api/interviews/:interviewId/answers/:answerId/evaluate` | Bearer JWT | Evaluate a single submitted answer via OpenAI |
| `POST` | `/api/interviews/:interviewId/evaluate` | Bearer JWT | Evaluate all answers via OpenAI, generate final report, and complete interview |
| `GET` | `/api/interviews/history` | Bearer JWT | Get paginated interview history (`?page=1&limit=10&status=&jobRoleSlug=`) |
| `GET` | `/api/interviews/:interviewId` | Bearer JWT | Get complete interview details (session, questions, answers, report) |

### Interview Reports
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/reports` | Bearer JWT | List paginated reports for the authenticated student |
| `GET` | `/api/reports/:reportId` | Bearer JWT | Get a specific interview report by report ID |
| `GET` | `/api/reports/interview/:interviewId` | Bearer JWT | Get the report linked to a specific interview ID |

### Voice Services (Prepared – Requires `OPENAI_API_KEY`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/voice/status` | Bearer JWT | Inspect voice config, supported audio MIME types, voices, and max upload size |
| `POST` | `/api/voice/transcribe` | Bearer JWT | Speech-to-text transcription for uploaded audio (`multipart/form-data`, field `audio`) |
| `POST` | `/api/voice/speak` | Bearer JWT | Text-to-speech synthesis returning binary audio (`audio/mpeg`, `audio/wav`, etc.) |
| `GET` | `/api/voice/questions/:questionId/audio` | Bearer JWT | Speak a persisted interview question prompt directly as audio |

## Standard Response Format

- **Success:**
  ```json
  {
    "success": true,
    "message": "Optional status message",
    "data": {}
  }
  ```
- **Error:**
  ```json
  {
    "success": false,
    "error": {
      "code": "MACHINE_READABLE_CODE",
      "message": "Human-readable error explanation",
      "details": []
    }
  }
  ```
