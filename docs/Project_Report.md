<!-- ==================== SECTION 1: TITLE PAGE ==================== -->
<div align="center">

# AI INTERVIEW PREPARATION SYSTEM – ADVANCED VOICE-BASED VERSION

**A Project Report Submitted in Partial Fulfillment of the Requirements for the Award of the Degree of**

### MASTER OF COMPUTER APPLICATIONS (MCA)

<br/>

**Submitted By**

**[STUDENT NAME]**  
**Register Number:** `[REGISTER NUMBER]`

<br/>

**Under the Guidance of**

**[PROJECT GUIDE NAME], `[QUALIFICATION / DESIGNATION]`**  
Department of Computer Applications

<br/>

**[DEPARTMENT OF COMPUTER APPLICATIONS]**  
**[COLLEGE / INSTITUTION NAME]**  
**[AFFILIATED UNIVERSITY NAME]**  
**[CITY, STATE – PINCODE]**

**[MONTH, YEAR]**

</div>

---

<!-- ==================== SECTION 2: BONAFIDE CERTIFICATE TEMPLATE ==================== -->
## 2. Bonafide Certificate

> *Note: Replace bracketed placeholders with official institutional details before printing and signing.*

<div align="center">

### **[COLLEGE / INSTITUTION NAME]**  
**[DEPARTMENT OF COMPUTER APPLICATIONS]**

**BONAFIDE CERTIFICATE**

</div>

This is to certify that the project report entitled **"AI INTERVIEW PREPARATION SYSTEM – ADVANCED VOICE-BASED VERSION"** is a bonafide record of the original work carried out by **[STUDENT NAME]** (Register Number: **[REGISTER NUMBER]**) in partial fulfillment of the requirements for the award of the degree of **Master of Computer Applications (MCA)** of **[AFFILIATED UNIVERSITY NAME]** during the academic year **[ACADEMIC YEAR]**.

<br/>

| | |
| --- | --- |
| **Project Guide** | **Head of the Department** |
| `[PROJECT GUIDE NAME]` | `[HOD NAME]` |
| `[DESIGNATION]` | Professor & Head |
| Department of Computer Applications | Department of Computer Applications |

<br/>

Submitted for the University Viva-Voce Examination held on **`[EXAMINATION DATE]`** at **[COLLEGE / INSTITUTION NAME]**.

| | |
| --- | --- |
| **Internal Examiner** | **External Examiner** |
| Signature: `___________________` | Signature: `___________________` |

---

<!-- ==================== SECTION 3: DECLARATION ==================== -->
## 3. Declaration

I, **[STUDENT NAME]** (Register Number: **[REGISTER NUMBER]**), hereby declare that the project report entitled **"AI INTERVIEW PREPARATION SYSTEM – ADVANCED VOICE-BASED VERSION"** submitted to the **Department of Computer Applications, [COLLEGE / INSTITUTION NAME]**, affiliated to **[AFFILIATED UNIVERSITY NAME]**, in partial fulfillment of the requirements for the award of the degree of **Master of Computer Applications (MCA)**, is an authentic record of my own work carried out under the supervision and guidance of **[PROJECT GUIDE NAME]**.

I further declare that the matter embodied in this report has not been submitted earlier to any other university or institution for the award of any degree, diploma, or certificate.

<br/>

**Place:** `[CITY]`  
**Date:** `[DATE]`  
**Signature of the Candidate:** `___________________`  
**Name:** `[STUDENT NAME]`  
**Register Number:** `[REGISTER NUMBER]`

---

<!-- ==================== SECTION 4: ACKNOWLEDGEMENT ==================== -->
## 4. Acknowledgement

I express my sincere gratitude to **[PRINCIPAL / DIRECTOR NAME]**, Principal of **[COLLEGE / INSTITUTION NAME]**, for providing the academic environment and infrastructural support necessary to complete this MCA final-year project.

I am deeply thankful to **[HOD NAME]**, Head of the Department of Computer Applications, for continuous encouragement, constructive reviews, and institutional guidance throughout the course of this work.

I extend my heartfelt gratitude to my project guide, **[PROJECT GUIDE NAME]**, `[DESIGNATION]`, Department of Computer Applications, for invaluable technical mentoring, architectural feedback, and patience during every phase of system design, implementation, and verification.

I also thank the faculty members, laboratory staff, classmates, and my family for their constant moral support and helpful suggestions throughout the completion of this project.

<br/>

**`[STUDENT NAME]`**

---

<!-- ==================== SECTION 5: ABSTRACT ==================== -->
## 5. Abstract

Technical and behavioral job interviews play a decisive role in campus placements and software engineering hiring, yet postgraduate computer applications students frequently lack accessible, voice-interactive mock interview environments capable of delivering structured feedback across both desktop and mobile platforms. Traditional study guides provide static lists of questions without spoken delivery, timing constraints, quantitative evaluation, or longitudinal progress tracking.

The **AI Interview Preparation System – Advanced Voice-Based Version** is a multi-platform interview preparation software system built around a **single shared Node.js and Express.js backend** and a **single MongoDB database (via Mongoose)** serving both a **responsive Web Application** (HTML5, CSS3, ES6 JavaScript) and a **Native Android Application** (Kotlin, XML with Material Design 3, MVVM architecture, Retrofit, and Kotlin Coroutines).

The platform supports secure student registration, login, and profile management using `bcryptjs` password hashing and stateless JSON Web Token (`JWT`) Bearer authentication with strict user-level data isolation. Students registering through the Web client can authenticate on Android with the same credentials and view synchronized interview history and reports across both platforms. Users select from eleven curated job roles (including Java Developer, Python Developer, Web Developer, Frontend Developer, Backend Developer, Full-Stack Software Developer, Database Developer, Android Developer, Data Analyst, QA Engineer, and HR/Behavioral), three difficulty tiers (Beginner/Easy, Intermediate/Medium, Advanced/Hard), and voice or text interaction modes.

To enable realistic voice-based mock interviews without requiring paid third-party AI APIs, the Web frontend utilizes the browser **Web Speech API** (`SpeechSynthesis` and `SpeechRecognition`) while the Android application utilizes native **TextToSpeech** and **SpeechRecognizer**, both accompanied by manual text editing fallback for unsupported devices or denied microphone permissions. Predefined role- and difficulty-mapped questions are loaded from the backend question bank and evaluated using a deterministic **local rule-based evaluation service** that computes scores from 0 to 100 across Technical Knowledge, Relevance, Clarity, Problem-Solving, and Confidence while reporting strengths, weaknesses, missing keywords, improvement suggestions, and sample improved answers. Additionally, modular OpenAI SDK services are cleanly prepared and environment-gated in the backend for optional future cloud AI activation without altering client contracts.

Automated verification passed `26/26` backend unit and real-MongoDB end-to-end integration tests, `8/8` Android JUnit and Retrofit contract tests with a clean debug APK build, and `124/124` Web DOM bindings. Live MongoDB Atlas connectivity and hardware voice testing are documented and ready for execution once environment credentials are added to `backend/.env`.

---

<!-- ==================== SECTION 6: TABLE OF CONTENTS ==================== -->
## 6. Table of Contents

1. Title Page
2. Bonafide Certificate
3. Declaration
4. Acknowledgement
5. Abstract
6. Table of Contents
7. Introduction
8. Problem Statement
9. Existing System
10. Proposed System
11. Objectives
12. Scope of the Project
13. Hardware Requirements
14. Software Requirements
15. Technology Stack
16. System Architecture
17. Module Description
18. Database Design
19. Implementation Details
20. Testing and Test Cases
21. Results and Screenshots
22. Advantages
23. Limitations
24. Future Enhancements
25. Conclusion
26. References

---

<!-- ==================== SECTION 7: INTRODUCTION ==================== -->
## 7. Introduction

Campus recruitment for software engineering, web development, mobile development, database administration, and analytics roles evaluates candidates not only on theoretical knowledge but also on spoken clarity, structured problem-solving under time pressure, and the ability to articulate technical trade-offs clearly. While students routinely practice coding syntax or read textbook interview notes, many experience hesitation, filler-word overuse, or incomplete technical explanations when asked to respond verbally in a real interview setting.

Modern web and mobile ecosystems make it practical to simulate realistic voice-based mock interviews directly on a student's laptop or smartphone. By combining a centralized RESTful backend (`Node.js` + `Express.js`), a flexible NoSQL document store (`MongoDB`), browser-native speech APIs on the Web, and native speech APIs on Android (`Kotlin`), students can practice consistently from any device while maintaining a single persistent record of their preparation progress.

This project implements the **AI Interview Preparation System – Advanced Voice-Based Version** as an end-to-end, multi-client engineering solution. Rather than locking students behind mandatory paid API keys, the core workflow operates completely free using a curated role/difficulty question bank, client-side voice synthesis and recognition with manual fallback, and a deterministic server-side rule-based evaluation engine, while preserving clean modular interfaces for optional future OpenAI integration.

---

<!-- ==================== SECTION 8: PROBLEM STATEMENT ==================== -->
## 8. Problem Statement

MCA and computer science students preparing for technical and HR placement interviews face four recurring obstacles:

1. **Lack of Spoken Practice:** Reading printed or web-based Q&A articles does not train students to listen to questions, think within time bounds, and articulate clear verbal responses with minimal filler words.
2. **Absence of Objective, Structured Feedback:** Self-practice rarely quantifies whether an answer covered expected technical concepts, stayed relevant to the prompt, demonstrated structured reasoning, or missed essential domain keywords.
3. **Fragmented Multi-Device Experience:** Many academic prototypes exist as standalone web pages or disconnected mobile apps without shared authentication or synchronized interview history.
4. **Dependency on Paid Cloud APIs:** Interview practice apps that rely exclusively on paid external LLM APIs break immediately when API quotas expire or when students cannot fund recurring cloud billing during college preparation.

There is therefore a clear need for a secure, cross-platform (Web + Android), voice-capable mock interview system backed by a unified API and database that delivers real-time rule-based evaluation at zero operating cost while remaining architected for optional future AI expansion.

---

<!-- ==================== SECTION 9: EXISTING SYSTEM ==================== -->
## 9. Existing System

Currently available interview preparation approaches fall into three categories, each exhibiting notable limitations:

1. **Static Question Websites and PDF Guides:** Offer lists of technical questions and answers without interactive timing, voice interaction, personalized evaluation, or historical score tracking.
2. **Manual Peer Mock Interviews:** Provide realistic verbal interaction but depend on scheduling mentors or seniors, lack standardized scoring rubrics, and do not retain structured per-question reports or missing-keyword analysis.
3. **Commercial Paid Mock-Interview Platforms:** Often require paid subscriptions or external AI API billing, lock user data into proprietary silos, or support only a single platform (either desktop web or mobile, rarely unified with an open academic codebase).

**Drawbacks of Existing Systems:**
- No unified Web + Android experience sharing one open student database.
- Limited or paid-only access to automated feedback and keyword gap detection.
- Poor accessibility when microphone hardware or browser speech recognition is unavailable.

---

<!-- ==================== SECTION 10: PROPOSED SYSTEM ==================== -->
## 10. Proposed System

The proposed **AI Interview Preparation System – Advanced Voice-Based Version** provides an integrated, multi-platform preparation environment built on four engineering pillars:

1. **Unified Backend & Shared MongoDB Database:** A single `Node.js` + `Express.js` REST API connected to `MongoDB` (`Mongoose`) serves both Web and Android applications using identical endpoints, validation rules, `bcryptjs` password hashing, and `JWT` Bearer authentication.
2. **Multi-Category, Difficulty-Tiered Predefined Question Bank:** Supports eleven job roles—including the seven core developer tracks (Java Developer, Python Developer, Web Developer, Frontend Developer, Backend Developer, Full-Stack Software Developer, Database Developer) plus Android, Data Analyst, QA, and HR/Behavioral—across Beginner (`easy`), Intermediate (`medium`), and Advanced (`hard`) difficulty levels.
3. **Dual-Platform Voice Interaction with Manual Fallback:**
   - **Web Client:** Uses browser `SpeechSynthesis` (with voice selection, speech rate, auto-read toggle) and `SpeechRecognition` (`webkitSpeechRecognition`) with live word count, filler-word count, WPM metrics, and an always-editable textarea fallback.
   - **Android Client:** Uses native `TextToSpeech` and `SpeechRecognizer` with runtime `RECORD_AUDIO` permission handling, Android 11+ `<queries>` declarations, live partial transcripts, elapsed timer, and seamless manual editing fallback.
4. **Deterministic Local Rule-Based Evaluation Engine (Zero Paid APIs) + Future AI Hooks:** Evaluates each answer across Technical Knowledge, Relevance, Clarity, Problem-Solving, and Confidence (`0–100`), returning strengths, weaknesses, missing keywords, actionable suggestions, sample improved answers, and a persistent final `Report`. Separate OpenAI SDK modules remain cleanly isolated and disabled by default unless an administrator explicitly configures `OPENAI_API_KEY`.

---

<!-- ==================== SECTION 11: OBJECTIVES ==================== -->
## 11. Objectives

The primary objectives of the project are:

1. To design and implement a modular, secure `Node.js` + `Express.js` REST backend connected to `MongoDB` with five related collections (`users`, `interviews`, `questions`, `answers`, `reports`).
2. To implement student registration, login, profile management, `bcryptjs` password hashing, `JWT` Bearer authentication, and strict user-level data isolation.
3. To develop a responsive HTML5/CSS3/ES6 JavaScript Web application supporting desktop and mobile browsers with browser Text-to-Speech, Speech Recognition, and manual fallback.
4. To develop a native Kotlin Android application following MVVM architecture, Material Design 3, Retrofit, Coroutines, `EncryptedSharedPreferences`, Android `TextToSpeech`, and `SpeechRecognizer`.
5. To implement a predefined role/difficulty question bank and a deterministic local rule-based evaluation service that operates without paid AI APIs while reporting scores, strengths, weaknesses, missing keywords, suggestions, and sample improved answers.
6. To verify end-to-end cross-platform synchronization (Web registration → Android login, shared interview history and reports) through automated unit, contract, and real-MongoDB integration tests.

---

<!-- ==================== SECTION 12: SCOPE OF THE PROJECT ==================== -->
## 12. Scope of the Project

**In Scope (Implemented):**
- Shared REST API server (`backend/`) with health diagnostics, authentication, profile management, job roles catalog, interview sessions, predefined questions, answer submission, local rule-based evaluation, report generation, history pagination, and environment-gated OpenAI/voice preparation modules.
- Responsive Web Application (`web/`) served directly by Express (`http://localhost:5000/`) and compatible with standalone CORS web origins.
- Native Kotlin Android Application (`android/`) supporting API 24–36, configured for Android Emulator (`10.0.2.2:5000`) and customizable LAN/release URLs via Gradle properties.
- Cross-platform data persistence and user-level access isolation in MongoDB.

**Out of Scope for Current Phase (Prepared / Deferred):**
- Paid live OpenAI API inference (modules are implemented and validated, but intentionally inactive without `OPENAI_API_KEY`).
- Video-based facial emotion / eye-contact analysis.
- Institutional recruiter/admin analytics dashboard.

---

<!-- ==================== SECTION 13: HARDWARE REQUIREMENTS ==================== -->
## 13. Hardware Requirements

### Development & Server Workstation
- **Processor:** Intel Core i5 (8th Gen+) / AMD Ryzen 5 or equivalent (64-bit, virtualization enabled for Android Emulator)
- **RAM:** Minimum 8 GB (16 GB recommended when running Android Studio + AVD Emulator simultaneously)
- **Storage:** Minimum 10 GB free disk space (for Node.js dependencies, Android SDK, and Gradle caches)
- **Audio Hardware:** Working microphone and speakers/headset (for live voice testing)
- **Network:** Active internet connection for MongoDB Atlas cloud connectivity

### End-User Client Devices
- **Web Client:** Any modern laptop, desktop, or smartphone capable of running Chrome, Edge, Firefox, or Safari
- **Android Client:** Any Android smartphone or emulator running Android 7.0 (API 24) or higher with at least 2 GB RAM and optional microphone hardware

---

<!-- ==================== SECTION 14: SOFTWARE REQUIREMENTS ==================== -->
## 14. Software Requirements

- **Operating System:** Windows 10/11, macOS, or Linux (developed and verified on Windows)
- **Backend Runtime:** Node.js `v18+` (verified on `v24.21.0`) and npm (`v11.19.0`)
- **Database:** MongoDB Atlas (M0 Free tier or higher) / MongoDB `v6+` (`mongodb-memory-server` `v11.4.0` used for automated E2E tests)
- **Web Browser:** Google Chrome or Microsoft Edge (recommended for full Web Speech Recognition + Text-to-Speech); Firefox/Safari supported with manual answer fallback
- **Android IDE & Toolchain:** Android Studio (with bundled OpenJDK `21.0.8`), Android SDK Platform `36`, Build Tools `35.0.0`/`36.1.0`, Gradle `8.13`, Android Gradle Plugin `8.13.2`, Kotlin `2.0.21`
- **Version Control & API Tools:** Git, VS Code / Android Studio

---

<!-- ==================== SECTION 15: TECHNOLOGY STACK ==================== -->
## 15. Technology Stack

| Layer | Technologies & Actual Installed Versions | Purpose |
| --- | --- | --- |
| **Backend Runtime & Framework** | Node.js `v24.21.0`, Express.js `^4.22.3` | Modular REST API routing and middleware pipeline |
| **Database & ODM** | MongoDB Atlas, Mongoose `^9.13.1` | Document persistence, schema validation, indexing, virtual relations |
| **Security & Validation** | `bcryptjs` `^3.0.3`, `jsonwebtoken` `^9.0.3`, `helmet` `^8.3.0`, `cors` `^2.8.6`, `express-rate-limit` `^8.7.5`, `express-validator` `^7.3.2` | Password hashing, stateless JWT auth, security headers, CORS, rate limiting, input validation |
| **Upload & Optional AI SDK** | `multer` (memory upload), `openai` `^7.66.0` (env-gated, inactive by default) | Future audio upload and optional cloud AI integration |
| **Web Frontend** | HTML5, CSS3 (Flexbox/Grid), Vanilla ES6 Modules, Web Speech API (`SpeechSynthesis` & `SpeechRecognition`) | Responsive multi-view SPA with browser voice + manual fallback |
| **Android Frontend** | Kotlin `2.0.21`, XML ViewBinding, Material Design 3 (`1.12.0`), Lifecycle ViewModel (`2.8.7`), Coroutines (`1.9.0`), Retrofit (`2.11.0`), OkHttp (`4.12.0`), Gson, `androidx.security:security-crypto` (`1.1.0-alpha06`), Android `TextToSpeech`, `SpeechRecognizer` | Native MVVM mobile client with encrypted JWT storage and voice interaction |
| **Testing Stack** | Node `node:test`, `supertest` `^7.3.2`, `mongodb-memory-server` `v11.4.0`, JUnit 4 (`4.13.2`), `kotlinx-coroutines-test`, OkHttp `MockWebServer` | Unit, contract, and real-MongoDB end-to-end integration testing |

---

<!-- ==================== SECTION 16: SYSTEM ARCHITECTURE ==================== -->
## 16. System Architecture

The platform implements a decoupled three-tier client–server architecture in which both the Web client and the Android client consume the same backend REST endpoints and share the same MongoDB database. Complete standalone diagrams are also stored in `docs/System_Architecture.md` and `docs/diagrams/*.mmd`.

### 16.1 High-Level System Architecture Diagram

```mermaid
flowchart TB
    subgraph Clients["Client Layer"]
        WEB["Web Application\nHTML5 / CSS3 / ES6 JS\nWeb Speech API + Manual Fallback"]
        AND["Android Application\nKotlin / Material 3 / MVVM\nTextToSpeech + SpeechRecognizer\nRetrofit + EncryptedSharedPreferences"]
    end

    subgraph Backend["Shared Backend (Node.js + Express.js)"]
        MW["Middleware\nHelmet • CORS • Rate Limit • Validation • JWT Auth • Error Handler"]
        ROUTES["REST API Routes\n/api/health • /api/auth • /api/users • /api/job-roles\n/api/interviews • /api/reports • /api/voice"]
        SERVICES["Core Services\nauth.service • interview.service\nquestionBank • localEvaluation.service"]
    end

    subgraph Database["Shared Database"]
        MONGO[("MongoDB / Atlas\nusers • interviews • questions\nanswers • reports")]
    end

    WEB -->|"JSON + Bearer JWT\nX-Client-Platform: web"| MW
    AND -->|"JSON + Bearer JWT\n10.0.2.2:5000 (Emulator)\nX-Client-Platform: android"| MW
    MW --> ROUTES --> SERVICES --> MONGO
```

### 16.2 Level 0 Context DFD

```mermaid
flowchart LR
    Student["Student (Web / Android)"]
    Sys(("0.0\nAI Interview\nPreparation System"))
    DB[("MongoDB")]

    Student -->|"Auth, Role/Difficulty, Voice/Text Answers, Profile"| Sys
    Sys -->|"JWT, Questions, TTS Audio, Scores, Feedback, Reports"| Student
    Sys <-->|"Read / Write Collections"| DB
```

### 16.3 Sequence Flow (Mock Interview Lifecycle)

```mermaid
sequenceDiagram
    actor Student
    participant App as Web / Android Client
    participant API as Express Backend
    participant Eval as LocalEvaluationService
    participant DB as MongoDB

    Student->>App: Login with Email & Password
    App->>API: POST /api/auth/login
    API->>DB: Verify User & bcrypt hash
    API-->>App: 200 OK { token, user }
    Student->>App: Select Role & Difficulty
    App->>API: POST /api/interviews/start + POST /questions/generate (local)
    API->>DB: Save Interview & Predefined Questions
    API-->>App: 201 Created { interview, questions }
    App->>Student: Speak Question (TTS) & Capture Voice/Manual Answer
    App->>API: POST /answers + POST /answers/:id/evaluate (local)
    API->>Eval: Score Technical, Relevance, Clarity, Problem-Solving
    API->>DB: Persist Answer + Evaluation
    API-->>App: 200 OK { scores, strengths, weaknesses, missingKeywords, improvedAnswer }
    Student->>App: Finish Interview
    App->>API: POST /api/interviews/:id/evaluate (local)
    API->>DB: Save Report & Mark Interview Completed
    API-->>App: 200 OK { interview, report, answers }
```

---

<!-- ==================== SECTION 17: MODULE DESCRIPTION ==================== -->
## 17. Module Description

### 17.1 Authentication & Security Module (`backend/src/services/auth.service.js`, `auth.middleware.js`)
Handles student registration, duplicate email detection (`409`), `bcryptjs` hashing (12 salt rounds), password verification, JWT signing with configurable expiry (`JWT_EXPIRES_IN`), and `requireAuth` Bearer token middleware attaching `req.user` and `req.auth`. Enforces a dedicated brute-force rate limiter (`20` requests / 15 minutes) on `/api/auth/*`.

### 17.2 Student Profile & Dashboard Module (`user.controller.js`, `DashboardFragment`, `ProfileFragment`, `web/js/app.js`)
Aggregates total interviews, completed sessions, and recent average score across the last five reports (`GET /api/users/profile`), and supports updating full name, target job role, experience level, skills, bio, preferred mode, and education (`PUT /api/users/profile`).

### 17.3 Role Catalog & Predefined Question Bank (`jobRoles.js`, `questionBank.js`)
Exposes eleven curated job roles (`GET /api/job-roles`) with search and category filtering. `selectPredefinedQuestions()` uses a tiered priority selection strategy (exact role + difficulty + interview type → exact role + interview type → exact role → general HR/behavioral) to guarantee distinct, role-relevant questions with `expectedKeyPoints`, domain `keywords`, and `sampleAnswer`.

### 17.4 Voice Interview Module (`web/js/speech.js`, `TextToSpeechHelper.kt`, `VoiceRecognitionHelper.kt`, `InterviewActivity.kt`)
- **Web:** Detects `window.speechSynthesis` and `SpeechRecognition || webkitSpeechRecognition`, provides voice selector, speech rate, auto-read toggle, live interim transcript display, word/filler/WPM metrics, and manual textarea editing.
- **Android:** Wraps `TextToSpeech` (with `UtteranceProgressListener` and stop/auto-read controls) and `SpeechRecognizer` (with `ActivityResultContracts.RequestPermission` for `RECORD_AUDIO`, partial transcript display, elapsed timer, and automatic fallback when recognition services are unavailable).

### 17.5 Local Rule-Based Evaluation & Reporting Module (`localEvaluation.service.js`, `interview.service.js`)
Evaluates each candidate answer without paid APIs using deterministic linguistic and domain-concept analysis across five metrics, identifies missed keywords and key points, produces tailored strengths/weaknesses/suggestions/model answers, and aggregates session metrics into a persisted `Report` document with readiness classification (`needs_improvement`, `developing`, `interview_ready`, `strong_candidate`).

### 17.6 Interview History & Report Viewer Module (`HistoryFragment`, `ReportActivity`, `web/js/app.js`)
Retrieves paginated, status-filterable interview history (`GET /api/interviews/history`), supports resuming `in_progress` interviews, and displays complete performance reports (`GET /api/interviews/:interviewId`, `GET /api/reports/interview/:interviewId`) synchronized between Web and Android.

### 17.7 Prepared Cloud AI & Voice Extension Module (`openaiClient.service.js`, `aiQuestion.service.js`, `aiEvaluation.service.js`, `speechToText.service.js`, `textToSpeech.service.js`)
Modular OpenAI SDK wrappers with strict runtime JSON response validators (`validateGeneratedQuestionsResponse`, `validateEvaluationResponse`), per-user AI rate limiting (`aiUsageLimiter`), and `multer` audio upload validation (`/api/voice/*`). Intentionally inactive until `OPENAI_API_KEY` is provided.

---

<!-- ==================== SECTION 18: DATABASE DESIGN ==================== -->
## 18. Database Design

The MongoDB schema consists of five interrelated collections (`users`, `interviews`, `questions`, `answers`, `reports`). Complete field-by-field tables are documented in `docs/Database_Design.md`.

```mermaid
erDiagram
    USERS ||--o{ INTERVIEWS : "starts"
    USERS ||--o{ QUESTIONS : "owns"
    USERS ||--o{ ANSWERS : "submits"
    USERS ||--o{ REPORTS : "owns"
    INTERVIEWS ||--o{ QUESTIONS : "has"
    INTERVIEWS ||--o{ ANSWERS : "collects"
    INTERVIEWS ||--o| REPORTS : "generates"
    QUESTIONS ||--o| ANSWERS : "answered_by"
```

### Key Relationships & Indexing Summary
- **`users`**: Unique index on `email`; `password` excluded via `select: false` and `toJSON` transform; virtuals `interviews` and `reports`.
- **`interviews`**: Foreign key `user → User`, optional `report → Report`; compound index `{ user: 1, createdAt: -1 }` for fast reverse-chronological history; `clientPlatform` tracks `web` vs `android`.
- **`questions`**: Foreign keys `interview → Interview`, `user → User`; unique compound index `{ interview: 1, order: 1 }`; stores `expectedKeyPoints` for deterministic evaluation.
- **`answers`**: Foreign keys `interview → Interview`, `question → Question`, `user → User`; unique compound index `{ interview: 1, question: 1 }`; embeds `voiceMetadata` (`durationSec`, `wordsPerMinute`, `fillerWordCount`) and `evaluation` (`overallScore`, `technicalKnowledge`, `relevance`, `clarity`, `problemSolving`, `strengths`, `weaknesses`, `matchedKeywords`, `missingKeywords`, `suggestions`, `improvedAnswer`).
- **`reports`**: Unique foreign key `interview → Interview` (1:1), foreign key `user → User`; compound index `{ user: 1, generatedAt: -1 }`; embeds `categoryScores`, `voiceSummary`, and `questionBreakdown`.

---

<!-- ==================== SECTION 19: IMPLEMENTATION DETAILS ==================== -->
## 19. Implementation Details

### 19.1 Actual Project Folder Structure
```text
AI-INTERVIEW/
├── backend/                     # Shared Node.js + Express + Mongoose REST API
│   ├── scripts/verify-db.js     # MongoDB Atlas connectivity & index verification script
│   ├── src/
│   │   ├── app.js, server.js    # Express pipeline (serves Web static assets + /api)
│   │   ├── config/              # env.js, db.js, jobRoles.js, questionBank.js
│   │   ├── controllers/         # health, auth, user, jobRole, interview, report, voice
│   │   ├── middleware/          # auth, db, validate, error, aiRateLimit, upload
│   │   ├── models/              # User, Interview, Question, Answer, Report
│   │   ├── routes/              # index + 7 REST route modules
│   │   ├── services/            # auth, interview, localEvaluation + modular OpenAI/voice
│   │   └── validators/          # express-validator schemas
│   └── tests/                   # backend.test.js (17 tests), e2e.integration.test.js (9 tests)
├── web/                         # Responsive Web Frontend (HTML5 / CSS3 / ES6 JS)
│   ├── index.html
│   ├── css/styles.css
│   └── js/                      # config.js, api.js, speech.js, ui.js, app.js
├── android/                     # Native Android Studio Kotlin Project (MVVM)
│   └── app/src/main/
│       ├── AndroidManifest.xml  # INTERNET, RECORD_AUDIO, TTS & SpeechRecognizer <queries>
│       ├── res/                 # Material 3 themes, 12 XML layouts, vector icons, menus
│       └── java/com/aiinterview/app/
│           ├── data/            # SessionManager, ApiModels, ApiService, RetrofitClient, Repository
│           ├── util/            # DifficultyMapper, SpeechMetricsHelper, TTS & Voice helpers
│           └── ui/              # Splash, Auth, Main (Dashboard/Setup/History/Profile), Interview, Report
└── docs/                        # Formal MCA Documentation & Diagrams
```

### 19.2 Local Rule-Based Evaluation Formula (`localEvaluation.service.js`)
Each answer is tokenized and scored deterministically across four weighted dimensions:
- **Technical Knowledge (35% weight):** Combines expected key-point concept coverage (65%) and domain keyword matching (35%), scaled by a difficulty-adjusted word-length factor (`easy`: 25 words, `medium`: 35 words, `hard`: 45 words) with penalties for repetitive text.
- **Relevance (25% weight):** Measures overlap with meaningful question prompt tokens combined with matched key points and domain keywords.
- **Clarity (20% weight):** Evaluates sentence segmentation, optimal length balance, filler-word ratio (`um`, `uh`, `like`, `actually`, `basically`, `you know`), and spoken WPM pacing (`105–165` WPM optimal band).
- **Problem-Solving (20% weight):** Detects structured reasoning markers (`because`, `therefore`, `trade-off`, `for example`, `first`/`second`, `edge case`, `optimize`, `complexity`, `security`) alongside key-point depth.
- **Overall Score:** $\text{Overall} = \text{round}(0.35 \cdot T + 0.25 \cdot R + 0.20 \cdot C + 0.20 \cdot P)$, clamped to $[0, 100]$.

### 19.3 Cross-Platform Security Controls
- **Password Storage:** `bcryptjs` with 12 salt rounds; passwords are never returned in JSON responses.
- **Token Security:** Web stores Bearer JWT in `localStorage` and clears on `401`; Android stores JWT in `EncryptedSharedPreferences` (`AES256_GCM`) via `SessionManager.kt` and redacts `Authorization` headers in OkHttp logs.
- **Network Security:** Android `network_security_config.xml` restricts cleartext HTTP strictly to local emulator development (`10.0.2.2`, `localhost`, `127.0.0.1`) and enforces HTTPS for all external domains. Express applies `helmet`, strict CORS origin checks, request size caps (`1 MB`), and rate limiters.

---

<!-- ==================== SECTION 20: TESTING AND TEST CASES ==================== -->
## 20. Testing and Test Cases

All automated tests executed during system verification are summarized below (full details in `docs/Testing_Report.md`).

| Test Category | Total Executed | Passed | Failed | Not Executed |
| --- | :---: | :---: | :---: | :---: |
| Backend Unit & Route Tests (`npm test`) | 17 | 17 | 0 | 0 |
| Real-MongoDB E2E Cross-Platform & Isolation Tests (`npm run test:e2e`) | 9 | 9 | 0 | 0 |
| Android Gradle Build (`assembleDebug`) & JUnit/MockWebServer (`testDebugUnitTest`) | 9 | 9 | 0 | 0 |
| Web Frontend ES6 Syntax, Static Serving & DOM ID Audit | 3 | 3 | 0 | 0 |
| Live External / Hardware Checks (Atlas Cloud, Chrome Mic, Android Emulator Mic) | 0 | 0 | 0 | 3 |

### Representative Executed Test Cases

| TC ID | Module | Input / Scenario | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- | --- |
| TC-01 | Auth (Web) | `POST /api/auth/register` with valid MCA student details | `201 Created`, JWT issued, bcrypt hash stored | Verified `$2...` hash in MongoDB; duplicate email returned `409` | **PASS** |
| TC-02 | Shared Login (Android) | `POST /api/auth/login` with Web-registered credentials (`X-Client-Platform: android`) | `200 OK`, identical `user.id` & valid JWT | Matched `user.id`; wrong password returned `401` | **PASS** |
| TC-03 | Question Bank | `POST /api/interviews/:id/questions/generate` (`engine: "local"`) | `201 Created` with distinct role/difficulty questions | Saved & returned 3–5 unique questions (`predefined-bank-v1`) | **PASS** |
| TC-04 | Rule-Based Evaluator | Submit strong vs. weak answers & call `/answers/:id/evaluate` | Strong answer scores >25 pts higher; returns `missingKeywords` & `improvedAnswer` | Strong scored significantly higher; all structured fields present (`local-rule-based-v1`) | **PASS** |
| TC-05 | Shared History Sync | Complete interview on Web, read on Android; complete on Android, read on Web | Both clients see `totalInterviews: 2`, `completedInterviews: 2` | Synchronized history & reports verified across both clients | **PASS** |
| TC-06 | User Isolation | Student B requests Student A's interview/report by ID | `404 Not Found`; Student B history empty | All cross-user probes returned `404`; tampered JWT returned `401` | **PASS** |
| TC-07 | Android Retrofit Contract | `RetrofitBackendContractTest` against `MockWebServer` | Sends `X-Client-Platform: android` & `Bearer` JWT; parses `401` JSON | `3/3` contract tests passed; `app-debug.apk` built (`8.04 MB`) | **PASS** |
| TC-08 | Web DOM Binding | Static audit of all `getElementById()` calls in `web/js/*.js` | Every referenced ID exists in `web/index.html` | `124/124` IDs verified (`0` missing) | **PASS** |
| TC-09 | Live MongoDB Atlas | `npm run verify:db` with real Atlas URI | Live Atlas ping & index initialization | **Not Executed** (`backend/.env` credentials not provided yet) | **NOT EXECUTED** |
| TC-10 | Live Browser / Emulator Voice | Interactive Chrome TTS/STT and Android AVD mic capture | Real-time spoken Q&A audio | **Not Executed** (Chrome remote debugging inactive; `0` ADB devices attached) | **NOT EXECUTED** |

---

<!-- ==================== SECTION 21: RESULTS AND SCREENSHOTS ==================== -->
## 21. Results and Screenshots

### 21.1 Verified Engineering Outputs
- **Backend Server:** Boots cleanly on port `5000`, exposes 19 REST endpoints, serves the Web SPA on `/` for browsers and JSON metadata for API clients, and passed `26/26` automated unit + real-MongoDB integration tests with zero warnings.
- **Web Application:** Responsive desktop/mobile UI with 6 views (Auth, Dashboard, Setup, Active Voice Interview Room, Performance Report, History, Profile) verified syntax-clean with `124/124` DOM bindings matched.
- **Android Application:** Compiles with zero errors into a signed debug APK (`android/app/build/outputs/apk/debug/app-debug.apk`, `8,042,939` bytes) covering 5 Activities, 4 Fragments, 6 ViewModels, and `8/8` passing JUnit/MockWebServer tests.

### 21.2 Screenshot Placeholders (For Final Print Submission)

> *Insert actual screenshots captured after configuring `backend/.env` with your MongoDB Atlas URI and running the Web app (`http://localhost:5000`) and Android Emulator (`app-debug.apk`):*

1. **Figure 21.1:** `[Insert Screenshot – Web Application Login & Registration Screen]`
2. **Figure 21.2:** `[Insert Screenshot – Web Student Dashboard & Interview Statistics]`
3. **Figure 21.3:** `[Insert Screenshot – Web Role & Difficulty Configuration Screen]`
4. **Figure 21.4:** `[Insert Screenshot – Web Active Voice Interview Room with TTS, Mic Controls & Instant Rule-Based Evaluation]`
5. **Figure 21.5:** `[Insert Screenshot – Web Interview Performance Report & Question Breakdown]`
6. **Figure 21.6:** `[Insert Screenshot – Web Interview History Screen]`
7. **Figure 21.7:** `[Insert Screenshot – Android Splash & Login/Registration Screens]`
8. **Figure 21.8:** `[Insert Screenshot – Android Dashboard & Category/Difficulty Selection]`
9. **Figure 21.9:** `[Insert Screenshot – Android Voice Interview Screen with TTS, SpeechRecognizer & Missing Keywords Card]`
10. **Figure 21.10:** `[Insert Screenshot – Android Interview Report & Synchronized History Showing Web + Android Sessions]`

---

<!-- ==================== SECTION 22: ADVANTAGES ==================== -->
## 22. Advantages

1. **Unified Multi-Platform Architecture:** One backend and one MongoDB database eliminate duplicate business logic and keep Web and Android user data continuously synchronized.
2. **Zero Mandatory Operating Cost:** Runs completely free using predefined curated questions, browser/Android native voice APIs, and local rule-based evaluation without requiring paid OpenAI billing.
3. **Resilient Voice + Manual Fallback Design:** Students on unsupported browsers, muted rooms, or devices without microphones can still complete every interview seamlessly via manual typing and transcript editing.
4. **Actionable, Transparent Evaluation:** Reports exact dimension scores, strengths, weaknesses, missing domain keywords, improvement suggestions, and sample model answers rather than opaque single numbers.
5. **Strong Security Posture:** Implements `bcryptjs` hashing, `JWT` authentication, encrypted Android token storage, strict user-scoped queries, rate limiting, CORS restrictions, and `helmet` headers.
6. **Extensible for Cloud AI:** Pre-built, validated OpenAI SDK services allow seamless future upgrade to generative LLM evaluation and cloud Whisper/TTS without rewriting Web or Android clients.

---

<!-- ==================== SECTION 23: LIMITATIONS ==================== -->
## 23. Limitations

1. **Rule-Based Semantic Depth:** Local evaluation relies on expected key-point matching, domain keyword overlap, reasoning markers, and length/clarity heuristics; it cannot match the deep semantic paraphrasing comprehension of a large language model when a student uses unconventional phrasing.
2. **Predefined Question Bank Size:** Without enabling the optional OpenAI question generator, repeated practice within the same role and difficulty draws from the finite predefined question bank.
3. **Browser SpeechRecognition Variability:** Browser-native `SpeechRecognition` is widely supported in Google Chrome and Microsoft Edge but unsupported in Mozilla Firefox and some mobile browsers (mitigated by the built-in manual fallback).
4. **External Environment Dependency:** Live MongoDB Atlas cloud persistence requires the user to configure `MONGODB_URI` and `JWT_SECRET` in `backend/.env` and whitelist their IP address in Atlas Network Access.

---

<!-- ==================== SECTION 24: FUTURE ENHANCEMENTS ==================== -->
## 24. Future Enhancements

1. **Activate Prepared OpenAI Modules:** Supply `OPENAI_API_KEY` in `backend/.env` to switch question generation, semantic answer evaluation, Whisper speech-to-text, and neural text-to-speech (`engine: "openai"`, `/api/voice/*`) live.
2. **Resume-Driven Question Personalization:** Parse uploaded PDF student resumes to tailor technical and project questions directly to the candidate's listed projects and internships.
3. **Coding & Whiteboard Round Support:** Integrate an embedded code editor with test-case execution for Data Structures and Algorithms (DSA) rounds.
4. **Speech Prosody & Video Confidence Analytics:** Analyze speaking pauses, vocal pitch stability, and optional camera eye-contact/posture cues.
5. **Placement Cell / Admin Analytics Dashboard:** Provide MCA department coordinators with anonymized batch readiness reports and topic-gap heatmaps.

---

<!-- ==================== SECTION 25: CONCLUSION ==================== -->
## 25. Conclusion

The **AI Interview Preparation System – Advanced Voice-Based Version** successfully fulfills its design goals as a complete, multi-platform MCA final-year software engineering project. By unifying a **responsive Web Application** and a **native Kotlin Android Application** atop a single **Node.js, Express.js, and MongoDB** backend, the system delivers secure cross-platform authentication, synchronized interview history, role- and difficulty-targeted mock interviews, native voice interaction with manual fallback, and instant rule-based performance evaluation without relying on paid APIs.

Comprehensive automated testing (`26/26` backend and real-MongoDB integration tests, `8/8` Android unit and Retrofit contract tests, clean Android APK build, and `124/124` verified Web DOM bindings) confirms that all core software components integrate reliably and enforce user-level data isolation. With a clean separation of concerns and pre-built optional OpenAI modules, the system serves both as an immediately usable zero-cost placement preparation tool and as a solid architectural foundation for future AI-driven enhancements.

---

<!-- ==================== SECTION 26: REFERENCES ==================== -->
## 26. References

1. OpenJS Foundation, *Node.js Documentation*, https://nodejs.org/docs/latest/api/
2. Express.js Contributors, *Express 4.x API Reference*, https://expressjs.com/en/4x/api.html
3. MongoDB, Inc., *MongoDB Manual & MongoDB Atlas Documentation*, https://www.mongodb.com/docs/
4. Automattic / Mongoose Contributors, *Mongoose ODM Documentation*, https://mongoosejs.com/docs/
5. M. Jones, J. Bradley, and N. Sakimura, *JSON Web Token (JWT)*, IETF RFC 7519, May 2015, https://datatracker.ietf.org/doc/html/rfc7519
6. W3C Speech API Community Group, *Web Speech API Specification (SpeechSynthesis & SpeechRecognition)*, https://wicg.github.io/speech-api/
7. Google Android Developers, *Guide to App Architecture (MVVM), ViewModel & Coroutines*, https://developer.android.com/topic/architecture
8. Google Android Developers, *Android SpeechRecognizer & TextToSpeech API Reference*, https://developer.android.com/reference/android/speech/SpeechRecognizer
9. Square, Inc., *Retrofit: A Type-Safe HTTP Client for Android and Java*, https://square.github.io/retrofit/
10. Google Material Design, *Material Design 3 Guidelines for Android*, https://m3.material.io/
11. OpenAI, *OpenAI Node.js SDK & Audio/Chat API Documentation*, https://platform.openai.com/docs/
