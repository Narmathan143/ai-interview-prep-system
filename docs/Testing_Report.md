# Software Testing & Verification Report

**Project:** AI Interview Preparation System – Advanced Voice-Based Version  
**Test Execution Environment:** Windows OS, Node.js `v24.21.0`, npm `11.19.0`, OpenJDK `21.0.8` (Android Studio JBR), Gradle `8.13`, Android SDK `compileSdk 36`, `mongodb-memory-server` `v11.4.0`.

---

## 1. Executive Test Summary

| Test Suite / Layer | Command / Tool | Executed | Passed | Failed | Not Executed | Status |
| --- | --- | :---: | :---: | :---: | :---: | --- |
| Backend Unit & Route Tests | `npm test` (`node:test` + `supertest`) | 17 | 17 | 0 | 0 | **PASSED** |
| Backend + Real MongoDB E2E Tests | `npm run test:e2e` (`mongodb-memory-server`) | 9 | 9 | 0 | 0 | **PASSED** |
| Android Build & APK Packaging | `.\gradlew.bat assembleDebug` | 1 | 1 | 0 | 0 | **PASSED** |
| Android JUnit & Retrofit Contract Tests | `.\gradlew.bat testDebugUnitTest` | 8 | 8 | 0 | 0 | **PASSED** |
| Web Frontend Syntax, Serving & DOM Audit | `node --check`, `supertest`, DOM audit script | 3 | 3 | 0 | 0 | **PASSED** |
| Live MongoDB Atlas Cluster Verification | `npm run verify:db` | 0* | 0 | 0 | 1 | **NOT EXECUTED** (`backend/.env` not configured) |
| Live Interactive Chrome Voice/UI Test | Chrome DevTools | 0 | 0 | 0 | 1 | **NOT EXECUTED** (Chrome remote debugging inactive) |
| Live Android Emulator / Device Mic & TTS | `adb` / Android Studio AVD | 0 | 0 | 0 | 1 | **NOT EXECUTED** (0 ADB devices attached) |

*\*`npm run verify:db` was executed without `backend/.env` and verified that it exits cleanly with code `1` and setup instructions rather than crashing.*

---

## 2. Backend Unit & Route Test Cases (`backend/tests/backend.test.js`)

| ID | Test Case Description | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| BE-01 | `GET /` with default API headers | `200 OK` JSON with `healthEndpoint: "/api/health"` | Returned `200 OK` with expected JSON | **PASS** |
| BE-02 | `GET /api/health` diagnostics | `200 OK` with database, auth, OpenAI config summary, no exposed secrets | Returned `200 OK`; `apiKey` undefined | **PASS** |
| BE-03 | MongoDB URI validator & Atlas error classifier | Validates `mongodb+srv://`, classifies auth (`8000`) & IP whitelist errors, rejects invalid scheme | All assertions matched | **PASS** |
| BE-04 | `GET /api/job-roles` listing & search | Returns role list; `?search=kotlin` filters to `android-developer`; invalid slug returns `404` | Returned expected roles and `404 JOB_ROLE_NOT_FOUND` | **PASS** |
| BE-05 | Unknown route & malformed JSON handling | `404 ROUTE_NOT_FOUND` and `400 INVALID_JSON` | Exact status codes and error codes returned | **PASS** |
| BE-06 | Auth payload validation (`register` / `login`) | Weak password / invalid email rejected with `400 VALIDATION_ERROR` and field details | Returned `400` with detailed validation errors | **PASS** |
| BE-07 | DB-disconnected guard on auth route | Returns `503 DATABASE_NOT_CONNECTED` when MongoDB is disconnected | Returned `503 DATABASE_NOT_CONNECTED` | **PASS** |
| BE-08 | Protected route authentication enforcement | Unauthenticated requests to profile, interviews, reports, voice rejected (`401`/`503`) | All 7 protected routes rejected with `success: false` | **PASS** |
| BE-09 | AI Question JSON validator | Deduplicates prompts, enforces schema, rejects short/invalid AI payloads (`502`) | Valid payloads normalized; invalid rejected with `502` | **PASS** |
| BE-10 | AI Answer Evaluation JSON validator | Enforces 0–100 scores across 4 dimensions, `weaknesses`, `suggestions`, `improvedAnswer` | Out-of-range scores and missing fields rejected (`502`) | **PASS** |
| BE-11 | Voice service input & transcript metrics | Rejects unsupported MIME (`application/pdf`), rejects invalid TTS voice, computes WPM & fillers | `wordCount: 14`, `fillerWordCount: 2`, `WPM: 84`; invalid inputs rejected | **PASS** |
| BE-12 | Unconfigured OpenAI service refusal | Rejects OpenAI calls with `503 AI_SERVICE_NOT_CONFIGURED` (no dummy responses) | Rejected cleanly with `503` | **PASS** |
| BE-13 | Mongoose model schemas & virtuals | Validates `User`, `Interview`, `Question`, `Answer`, `Report`, virtual relations, hides `password` | All 5 models validated; `user.toJSON().password` undefined | **PASS** |
| BE-14 | `bcryptjs` password & JWT signing | Matches valid password, rejects wrong password, verifies signed JWT claims | Validated true/false and JWT `sub`/`email`/`role` | **PASS** |
| BE-15 | Web static asset serving | `GET /` with `Accept: text/html` returns `index.html`; `/css/styles.css` & `/js/app.js` return `200` | All static Web assets served with correct MIME types | **PASS** |
| BE-16 | Predefined question bank selection | Returns 5 distinct role- and difficulty-matched questions with `expectedKeyPoints` | Returned 5 unique questions (`predefined-bank-v1`) | **PASS** |
| BE-17 | Local rule-based evaluator & report summary | Detailed answer scores significantly higher than weak answer; produces strengths, weaknesses, suggestions, report summary | `strongEval.overallScore > weakEval.overallScore + 25` (`local-rule-based-v1`) | **PASS** |

---

## 3. End-to-End Database & Cross-Platform Integration Tests (`backend/tests/e2e.integration.test.js`)

Executed against a real MongoDB database engine (`MongoMemoryServer`, ping `27ms`):

| ID | Test Case Description | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| E2E-01 | Health check with connected MongoDB | `status: "ok"`, `database.status: "connected"`, `pingOk: true`, secrets hidden | Returned `200 OK` with live ping and zero secrets | **PASS** |
| E2E-02 | CORS enforcement for Web, Android, and untrusted origin | Permits `http://127.0.0.1:5500` & headerless Android; blocks untrusted origin (`403`) | Exact CORS behavior verified | **PASS** |
| E2E-03 | Job roles catalog completeness | Includes all 7 Android categories (`java`, `python`, `web`, `frontend`, `backend`, `full-stack`, `database`) | All 7 required slugs present | **PASS** |
| E2E-04 | Web registration, bcrypt hash & duplicate email check | `201 Created`, stored password starts with `$2`, duplicate email returns `409` | Verified directly in MongoDB `User` collection | **PASS** |
| E2E-05 | Shared Login (Web-registered → Android login) | Android login succeeds (`200`) with same `user.id`; wrong password returns `401` | Shared credentials worked identically across platforms | **PASS** |
| E2E-06 | Cross-platform Profile Sync (Android PUT → Web GET) | Profile updates made on Android persist in MongoDB and appear on Web | Updated `fullName`, `targetRole`, `skills`, `education.degree` matched | **PASS** |
| E2E-07 | Full Web Interview Lifecycle (local mode, no OpenAI) | Start → load 3 predefined questions → submit voice + text answers → evaluate single answer (`missingKeywords`, `improvedAnswer`) → generate `Report` | Completed with `status: "completed"`, `aiModel: "local-rule-based-v1"`, `questionsAnswered: 2/3` | **PASS** |
| E2E-08 | Shared History & Reverse Sync (Web ↔ Android) | Android reads Web interview & report; Android completes `database-developer` interview; Web dashboard shows `totalInterviews: 2`, `completedInterviews: 2` | Both platforms read and wrote synchronized history | **PASS** |
| E2E-09 | User-Level Data Isolation & Tampered JWT | Student B gets `404` on Student A's interview/questions/reports and sees `0` items in history; tampered JWT returns `401` | Complete isolation enforced; `401 AUTH_TOKEN_INVALID` confirmed | **PASS** |

---

## 4. Android Application Testing (`android/`)

| ID | Test Case Description | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| AND-01 | Gradle Kotlin compilation & Debug APK packaging | Zero compilation errors; `app-debug.apk` generated | `BUILD SUCCESSFUL` in 22s; `app-debug.apk` (`8,042,939` bytes) created | **PASS** |
| AND-02 | `DifficultyMapperTest` (3 unit tests) | Maps Beginner/Intermediate/Advanced ↔ easy/medium/hard; validates 7 categories | 3/3 passed (`0` failures) | **PASS** |
| AND-03 | `SpeechMetricsHelperTest` (2 unit tests) | Accurate word count (15), filler words (2), WPM (90.0), and timer (`01:05`) | 2/2 passed (`0` failures) | **PASS** |
| AND-04 | `RetrofitBackendContractTest` (3 MockWebServer tests) | Injects `X-Client-Platform: android` & `Bearer` JWT; parses `401` error JSON; parses local question payloads | 3/3 passed (`0` failures) | **PASS** |
| AND-05 | Spinner state preservation audit fix | Selecting role in `AuthActivity` or `ProfileFragment` not overwritten on `StateFlow` re-emit | Fixed via `rolesAppliedFromApi` guard & verified via clean rebuild | **PASS** |
| AND-06 | Live Emulator / Physical Device Voice UI (`TextToSpeech` & `SpeechRecognizer`) | Runtime `RECORD_AUDIO` prompt, audio playback, live speech capture | Not executed (`0` ADB devices attached during automated run) | **NOT EXECUTED** |

---

## 5. Web Application Testing (`web/`)

| ID | Test Case Description | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| WEB-01 | ES6 module syntax verification (`node --check`) | Zero syntax errors across `config.js`, `api.js`, `speech.js`, `ui.js`, `app.js` | 5/5 modules syntax clean | **PASS** |
| WEB-02 | DOM Element ID binding audit | Every `getElementById()` call in Web JS exists in `web/index.html` | `124/124` DOM references verified (`0` missing) | **PASS** |
| WEB-03 | Express static serving & live smoke test | `GET /` returns `29,814`-byte HTML; CSS & JS return `200 OK` | Verified live on local Express server | **PASS** |
| WEB-04 | Interactive Chrome UI click-through & browser TTS/STT | Live audio output and microphone speech capture in Chrome | Not executed (Chrome DevTools remote debugging inactive) | **NOT EXECUTED** |

---

## 6. Live External Services Pending User Credentials

| ID | Item | Status | Action Needed |
| --- | --- | --- | --- |
| ENV-01 | Live MongoDB Atlas cloud cluster (`npm run verify:db`) | **NOT EXECUTED** | Create `backend/.env` with `MONGODB_URI` and `JWT_SECRET`, then run `npm run verify:db` |
| ENV-02 | Optional OpenAI AI & Cloud Voice (`/api/voice/*`, `engine: "openai"`) | **NOT EXECUTED** | Intentionally disabled for zero-cost local phase; add `OPENAI_API_KEY` later if desired |
