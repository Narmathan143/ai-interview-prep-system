# System Architecture & UML / Engineering Diagrams

**Project:** AI Interview Preparation System – Advanced Voice-Based Version

---

## 1. Architectural Overview

The system follows a **three-tier, multi-client RESTful architecture** where a single shared backend server (`Node.js` + `Express.js`) and a single document database (`MongoDB` via `Mongoose`) serve both the **Web Application** (`HTML/CSS/JS`) and the **Native Android Application** (`Kotlin` + `MVVM` + `Retrofit`).

Key architectural principles implemented in the codebase:
- **Unified REST API Contract:** Both Web (`fetch`) and Android (`Retrofit`/`OkHttp`) authenticate via stateless `Authorization: Bearer <JWT>` headers and identify themselves via `X-Client-Platform: web | android`.
- **Zero-Cost Local Operation with Future AI Readiness:** The backend defaults to the predefined role/difficulty question bank (`questionBank.js`) and deterministic rule-based evaluator (`localEvaluation.service.js`), while maintaining separate, environment-gated OpenAI SDK service modules (`openaiClient.service.js`, `aiQuestion.service.js`, `aiEvaluation.service.js`, `speechToText.service.js`, `textToSpeech.service.js`) that never leak secrets and return `503 AI_SERVICE_NOT_CONFIGURED` if invoked without `OPENAI_API_KEY`.
- **Graceful Client-Side Voice with Mandatory Fallback:** Both Web (Web Speech API) and Android (`TextToSpeech` + `SpeechRecognizer`) perform runtime capability checks and microphone permission checks, falling back smoothly to manual text editing whenever voice APIs are unavailable.
- **User-Scoped Data Isolation:** Every protected query filters records by `user: req.user._id`, preventing cross-student access to interviews, questions, answers, or reports.

---

## 2. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Clients["Client Layer (Multi-Platform)"]
        WEB["Web Application\nHTML5 / CSS3 / ES6 JS\nWeb Speech API (TTS + STT)\nManual Fallback"]
        AND["Android Application\nKotlin / XML / Material 3 / MVVM\nAndroid TextToSpeech + SpeechRecognizer\nEncryptedSharedPreferences + Retrofit"]
    end

    subgraph Backend["Shared Application Server (Node.js + Express.js)"]
        MW["Middleware Pipeline\nHelmet • CORS • Morgan • Rate Limit\nexpress-validator • JWT requireAuth • Error Handler"]
        CTRL["REST Controllers & Routes\n/api/health • /api/auth • /api/users\n/api/job-roles • /api/interviews\n/api/reports • /api/voice"]
        SVC["Service Layer\nauth.service • interview.service\nlocalEvaluation.service • questionBank"]
        AI["Optional Future AI Layer (Env-Gated)\nopenaiClient • aiQuestion • aiEvaluation\nspeechToText • textToSpeech"]
    end

    subgraph Data["Persistence Layer (MongoDB / Atlas via Mongoose)"]
        DB[("MongoDB Database\nusers • interviews • questions\nanswers • reports")]
    end

    WEB -->|"HTTPS / JSON + Bearer JWT\nX-Client-Platform: web"| MW
    AND -->|"HTTP(S) / JSON + Bearer JWT\n10.0.2.2:5000 (Emulator)\nX-Client-Platform: android"| MW
    MW --> CTRL
    CTRL --> SVC
    SVC -.->|"Optional when engine='openai'\n& OPENAI_API_KEY configured"| AI
    SVC -->|"Mongoose ODM\nIndexed Queries"| DB
```

---

## 3. Use Case Diagram

```mermaid
flowchart LR
    Student(("Student\n(Web / Android)"))

    subgraph System["AI Interview Preparation System"]
        UC1(["Register Account"])
        UC2(["Login & Manage Session"])
        UC3(["View & Update Profile"])
        UC4(["View Dashboard & Stats"])
        UC5(["Select Job Role & Difficulty"])
        UC6(["Start Mock Interview"])
        UC7(["Listen to Question via TTS"])
        UC8(["Answer via Voice (STT) or Manual Text"])
        UC9(["Evaluate Answer (Rule-Based)"])
        UC10(["Generate & View Performance Report"])
        UC11(["View & Filter Interview History"])
        UC12(["Resume In-Progress Session"])
        UC13(["Logout Securely"])
    end

    Student --> UC1
    Student --> UC2
    Student --> UC3
    Student --> UC4
    Student --> UC5
    Student --> UC6
    Student --> UC7
    Student --> UC8
    Student --> UC9
    Student --> UC10
    Student --> UC11
    Student --> UC12
    Student --> UC13
```

---

## 4. Data Flow Diagrams (DFD)

### 4.1 Level 0 DFD (Context Diagram)

```mermaid
flowchart LR
    Student["Student\n(Web Browser / Android App)"]
    System(("0.0\nAI Interview\nPreparation System"))
    MongoDB[("MongoDB\nDatabase")]

    Student -->|"Registration, Credentials, Role/Difficulty,\nVoice/Text Answers, Profile Updates"| System
    System -->|"JWT Token, Interview Questions,\nSpoken TTS Prompts, Scores, Feedback,\nMissing Keywords, Reports & History"| Student
    System -->|"Persist Users, Interviews, Questions,\nAnswers & Evaluation Reports"| MongoDB
    MongoDB -->|"Retrieve Auth Records, Sessions,\nHistory & Reports"| System
```

### 4.2 Level 1 DFD (Detailed Process Breakdown)

```mermaid
flowchart TB
    Student["Student (Web / Android)"]

    P1(("1.0\nAuthentication &\nProfile Mgmt"))
    P2(("2.0\nRole & Session\nInitialization"))
    P3(("3.0\nQuestion Loading &\nVoice Delivery"))
    P4(("4.0\nAnswer Capture &\nRule-Based Eval"))
    P5(("5.0\nReport Synthesis &\nHistory Retrieval"))

    D1[("D1: users")]
    D2[("D2: interviews")]
    D3[("D3: questions")]
    D4[("D4: answers")]
    D5[("D5: reports")]

    Student -->|"Register / Login / Profile"| P1
    P1 <-->|"Hash Check / Profile Read-Write"| D1
    P1 -->|"Signed JWT + Profile"| Student

    Student -->|"Role, Difficulty, Mode + JWT"| P2
    P2 -->|"Create Interview Session"| D2
    P2 -->|"Interview ID"| P3

    P3 -->|"Save Predefined Questions"| D3
    P3 -->|"Question Prompts (Text + TTS)"| Student

    Student -->|"Spoken Transcript / Manual Answer\n+ Speech Metrics"| P4
    D3 -->|"Expected Key Points & Keywords"| P4
    P4 -->|"Save Answer + Scores/Feedback"| D4
    P4 -->|"Instant Score, Strengths,\nMissing Keywords & Sample Answer"| Student

    Student -->|"Finish Interview / Open History"| P5
    D2 <--> P5
    D3 --> P5
    D4 --> P5
    P5 <-->|"Save & Fetch Reports"| D5
    P5 -->|"Final Report & Paginated History"| Student
```

---

## 5. Entity Relationship Diagram (ER Diagram)

```mermaid
erDiagram
    USERS ||--o{ INTERVIEWS : "starts"
    USERS ||--o{ QUESTIONS : "receives"
    USERS ||--o{ ANSWERS : "submits"
    USERS ||--o{ REPORTS : "owns"
    INTERVIEWS ||--o{ QUESTIONS : "contains"
    INTERVIEWS ||--o{ ANSWERS : "collects"
    INTERVIEWS ||--o| REPORTS : "produces"
    QUESTIONS ||--o| ANSWERS : "answered_by"

    USERS {
        ObjectId _id PK
        String fullName
        String email UK
        String password
        String role
        String targetRole
        String experienceLevel
        Array skills
        Object education
        String preferredMode
        Boolean isActive
        Date lastLoginAt
    }

    INTERVIEWS {
        ObjectId _id PK
        ObjectId user FK
        String jobRoleSlug
        String jobRoleTitle
        String interviewType
        String difficulty
        String mode
        String clientPlatform
        Number totalQuestions
        String status
        ObjectId report FK
        Number overallScore
        Date startedAt
        Date completedAt
    }

    QUESTIONS {
        ObjectId _id PK
        ObjectId interview FK
        ObjectId user FK
        Number order
        String prompt
        String category
        String difficulty
        String topic
        Array expectedKeyPoints
        Number suggestedTimeLimitSec
        String aiModel
    }

    ANSWERS {
        ObjectId _id PK
        ObjectId interview FK
        ObjectId question FK
        ObjectId user FK
        String answerText
        String inputMode
        Object voiceMetadata
        Number responseTimeSec
        Object evaluation
    }

    REPORTS {
        ObjectId _id PK
        ObjectId interview FK
        ObjectId user FK
        Number overallScore
        String readinessLevel
        Object categoryScores
        Object voiceSummary
        String summary
        Array strengths
        Array weaknesses
        Array suggestions
        Array questionBreakdown
        Number questionsTotal
        Number questionsAnswered
        Date generatedAt
    }
```

---

## 6. UML Class Diagram

```mermaid
classDiagram
    class User {
        +ObjectId _id
        +String fullName
        +String email
        -String password
        +String targetRole
        +String experienceLevel
        +String[] skills
        +comparePassword(candidate) Boolean
        +toJSON() Object
    }

    class Interview {
        +ObjectId _id
        +ObjectId user
        +String jobRoleSlug
        +String jobRoleTitle
        +String difficulty
        +String mode
        +String clientPlatform
        +String status
        +Number overallScore
    }

    class Question {
        +ObjectId _id
        +ObjectId interview
        +Number order
        +String prompt
        +String category
        +String[] expectedKeyPoints
    }

    class Answer {
        +ObjectId _id
        +ObjectId interview
        +ObjectId question
        +String answerText
        +String inputMode
        +VoiceMetadata voiceMetadata
        +AnswerEvaluation evaluation
    }

    class Report {
        +ObjectId _id
        +ObjectId interview
        +Number overallScore
        +String readinessLevel
        +CategoryScores categoryScores
        +String summary
        +String[] strengths
        +String[] weaknesses
        +String[] suggestions
    }

    class AuthService {
        +registerUser(payload) AuthData
        +loginUser(credentials) AuthData
        +signAccessToken(user) String
    }

    class InterviewService {
        +startInterview(user, payload) Interview
        +generateQuestionsForInterview(user, id, opts) QuestionsData
        +submitAnswer(userId, id, payload) Answer
        +evaluateSingleAnswer(userId, id, ansId, opts) EvalResult
        +evaluateInterview(userId, id, opts) ReportResult
        +getInterviewHistory(userId, query) HistoryPage
    }

    class LocalEvaluationService {
        +evaluateAnswer(input) AnswerEvaluation
        +generateInterviewReportSummary(input) ReportSummary
    }

    class AndroidInterviewRepository {
        -ApiService api
        -SessionManager sessionManager
        +login(email, password) ApiResult
        +startInterviewAndLoadQuestions(...) ApiResult
        +submitAndEvaluateAnswer(...) ApiResult
        +finishAndEvaluateInterview(id) ApiResult
        +getInterviewHistory(...) ApiResult
    }

    User "1" --> "0..*" Interview
    Interview "1" --> "1..*" Question
    Interview "1" --> "0..*" Answer
    Question "1" --> "0..1" Answer
    Interview "1" --> "0..1" Report
    AuthService ..> User
    InterviewService ..> Interview
    InterviewService ..> Question
    InterviewService ..> Answer
    InterviewService ..> Report
    InterviewService ..> LocalEvaluationService
    AndroidInterviewRepository ..> InterviewService : "HTTPS REST + JWT"
```

---

## 7. Sequence Diagram (End-to-End Voice Interview Flow)

```mermaid
sequenceDiagram
    actor Student
    participant Client as Web / Android Client
    participant API as Express Backend (/api)
    participant Eval as LocalEvaluationService
    participant DB as MongoDB

    Student->>Client: Enter Email & Password
    Client->>API: POST /api/auth/login (X-Client-Platform)
    API->>DB: Find User by email (+password)
    DB-->>API: User document (bcrypt hash)
    API-->>Client: 200 OK { token (JWT), user }

    Student->>Client: Select Role, Difficulty & Mode
    Client->>API: POST /api/interviews/start (Bearer JWT)
    API->>DB: Insert Interview (status: in_progress)
    DB-->>API: Interview document
    API-->>Client: 201 Created { interview }

    Client->>API: POST /api/interviews/:id/questions/generate (engine: local)
    API->>DB: Insert predefined Question documents
    DB-->>API: Saved Questions
    API-->>Client: 201 Created { questions }

    Client->>Student: Read Q1 aloud (Browser TTS / Android TextToSpeech)
    Student->>Client: Speak answer (SpeechRecognition / SpeechRecognizer) or type manually
    Client->>API: POST /api/interviews/:id/answers (answerText + voiceMetadata)
    API->>DB: Upsert Answer document
    DB-->>API: Saved Answer
    API-->>Client: 201 Created { answer }

    Client->>API: POST /api/interviews/:id/answers/:ansId/evaluate (engine: local)
    API->>Eval: evaluateAnswer(question, expectedKeyPoints, answerText, voiceMetadata)
    Eval-->>API: Scores, strengths, weaknesses, missingKeywords, suggestions, improvedAnswer
    API->>DB: Save Answer.evaluation
    API-->>Client: 200 OK { answer, evaluation }

    Student->>Client: Tap "Finish & Generate Report"
    Client->>API: POST /api/interviews/:id/evaluate (engine: local)
    API->>Eval: generateInterviewReportSummary(...)
    API->>DB: Upsert Report & update Interview (status: completed, overallScore)
    API-->>Client: 200 OK { interview, report, answers }
    Client->>Student: Display Performance Report (also accessible on the other platform)
```

---

## 8. Activity Diagram (Student Interview Workflow)

```mermaid
flowchart TD
    Start([Start App / Open Web URL]) --> CheckToken{Valid JWT\nSession?}
    CheckToken -->|No| Auth[Register or Login\nPOST /api/auth/*]
    Auth --> AuthOK{Auth\nSucceeded?}
    AuthOK -->|No| ShowAuthErr[Display Validation / Error Message] --> Auth
    AuthOK -->|Yes| Dashboard[Load Student Dashboard\nStats & Recent History]
    CheckToken -->|Yes| Dashboard

    Dashboard --> Setup[Select Job Role, Difficulty,\nQuestion Count & Mode]
    Setup --> CreateSession[Start Interview & Load\nPredefined Questions]
    CreateSession --> ShowQ[Display Question & Start Timer]
    ShowQ --> AutoTTS{TTS Available &\nAuto-Read On?}
    AutoTTS -->|Yes| SpeakQ[Read Question Aloud] --> VoiceCheck
    AutoTTS -->|No| VoiceCheck

    VoiceCheck{Voice Mode &\nSpeech Recognition\nAvailable?}
    VoiceCheck -->|Yes| MicPerm{Mic Permission\nGranted?}
    MicPerm -->|Yes| RecordVoice[Capture Spoken Transcript\n& Live Speech Metrics] --> EditAns
    MicPerm -->|No| FallbackNotice[Show Manual Fallback Notice] --> EditAns
    VoiceCheck -->|No| EditAns[Type / Edit Answer Manually]

    EditAns --> SubmitAns[Submit Answer & Run\nLocal Rule-Based Evaluation]
    SubmitAns --> ShowEval[Display Score, Strengths, Weaknesses,\nMissing Keywords & Sample Answer]
    ShowEval --> MoreQ{More Questions\nRemaining?}
    MoreQ -->|Yes| NextQ[Navigate to Next Question] --> ShowQ
    MoreQ -->|No| Finish[Finish Interview & Generate Report\nPOST /api/interviews/:id/evaluate]
    Finish --> ViewReport[Display Final Report &\nSave in Shared MongoDB History]
    ViewReport --> End([Return to Dashboard / History])
```
