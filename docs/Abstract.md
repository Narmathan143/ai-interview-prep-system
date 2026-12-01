# Abstract

**Project Title:** AI Interview Preparation System – Advanced Voice-Based Version  
**Degree:** Master of Computer Applications (MCA)  
**Submitted By:** `[STUDENT NAME]` (`[REGISTER NUMBER]`)  
**Institution:** `[COLLEGE / UNIVERSITY NAME]`

---

Technical and behavioral job interviews remain one of the most decisive stages in campus placement and software engineering recruitment, yet many computer science and MCA students lack structured, realistic, voice-interactive mock interview practice with objective performance feedback. Conventional preparation methods rely on static question sheets, self-assessment without quantitative scoring, or expensive proprietary coaching platforms that do not synchronize progress across desktop and mobile devices.

The **AI Interview Preparation System – Advanced Voice-Based Version** addresses this gap through a unified, multi-platform mock interview preparation platform engineered to serve both a **Web Application** (HTML5, CSS3, ES6 JavaScript) and a **Native Android Application** (Kotlin, XML with Material Design 3, MVVM, Retrofit, Coroutines) from a single shared **Node.js and Express.js REST API backend** connected to **MongoDB** via Mongoose.

The system implements secure student registration, login, and profile management using `bcryptjs` password hashing and JSON Web Token (`JWT`) Bearer authentication with strict user-level data isolation, allowing a student who registers on the Web platform to sign in seamlessly on Android and view synchronized interview history and reports across both clients. Students can configure mock interviews across eleven curated job roles (including Java Developer, Python Developer, Web Developer, Frontend Developer, Backend Developer, Full-Stack Software Developer, Database Developer, Android Developer, Data Analyst, QA Engineer, and HR/Behavioral), three difficulty tiers (Beginner/Easy, Intermediate/Medium, Advanced/Hard), and voice or text input modes.

To simulate realistic spoken interviews without requiring paid third-party AI APIs, the platform integrates **Web Speech API** (`SpeechSynthesis` and `SpeechRecognition`) on the Web client and native Android **TextToSpeech** and **SpeechRecognizer** on mobile, paired with mandatory manual text editing fallback for unsupported browsers, denied microphone permissions, or noisy environments. Role- and difficulty-mapped predefined questions are served from the backend question bank and evaluated using a deterministic **local rule-based evaluation engine** that scores responses from 0 to 100 across Technical Knowledge, Relevance, Clarity, Problem-Solving, and Confidence while identifying strengths, weaknesses, missing keywords, actionable improvement suggestions, and sample improved answers. In addition, modular OpenAI SDK services (question generation, evaluation, Whisper speech-to-text, and text-to-speech) are cleanly architected and environment-gated in the backend for optional future activation without altering client contracts.

Automated verification confirmed `26/26` backend unit and real-MongoDB end-to-end integration tests passing (including cross-platform login, synchronized history, and user data isolation), `8/8` Android JUnit and Retrofit contract tests passing with a clean debug APK build, and `124/124` Web DOM bindings verified. Live cloud MongoDB Atlas connectivity and hardware microphone/audio testing remain ready for execution once environment credentials are supplied in `backend/.env`.

**Keywords:** Voice-Based Mock Interview, Multi-Platform Architecture, Node.js, Express.js, MongoDB, JWT Authentication, Kotlin MVVM, Web Speech API, Android SpeechRecognizer, Rule-Based Answer Evaluation.
