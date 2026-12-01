# AI Interview Preparation System – Advanced Voice-Based Version

An MCA Final-Year Project providing an AI-powered, voice-enabled mock interview preparation platform designed to serve **both Web and Android** clients from a single shared backend and MongoDB Atlas database.

## System Architecture

```text
┌─────────────────────────────┐      ┌──────────────────────────────┐
│  Web Frontend (HTML/CSS/JS) │      │ Android App (Kotlin / Studio)│
└──────────────┬──────────────┘      └──────────────┬───────────────┘
               │   HTTPS + JSON + Bearer JWT        │
               └────────────────┬───────────────────┘
                                ▼
               ┌────────────────────────────────────┐
               │ Shared Backend (Node.js + Express) │
               │   • JWT + bcrypt Authentication    │
               │   • Interview & Report REST APIs   │
               │   • OpenAI Integration Service     │
               └─────────┬────────────────┬─────────┘
                         │                │
                         ▼                ▼
               ┌──────────────────┐ ┌────────────────┐
               │  MongoDB Atlas   │ │   OpenAI API   │
               └──────────────────┘ └────────────────┘
```

## Project Structure

- `backend/` — Shared Node.js + Express.js + Mongoose REST API server (implemented).
- `web/` — Responsive Web frontend using HTML, CSS, and ES6 JavaScript with Browser TTS, Speech Recognition, manual fallback, predefined questions, and local rule-based evaluation (implemented; served directly by Express at `http://localhost:5000/`).
- `android/` — Native Android application using Kotlin, XML + Material Design 3, MVVM, Retrofit, Coroutines, EncryptedSharedPreferences JWT storage, Android `TextToSpeech`, and `SpeechRecognizer` with manual fallback (implemented).

## Quick Start (Backend + Web App)

```bash
cd backend
npm install
copy .env.example .env
# Edit backend/.env with your MONGODB_URI and JWT_SECRET (OPENAI_API_KEY is optional in local mode)
npm run dev
```

Then open **`http://localhost:5000`** in Chrome or Edge to use the Web Application (or open `web/index.html` via Live Server while the backend runs on port `5000`).

For full backend setup, MongoDB Atlas configuration, and REST API documentation, see [backend/README.md](./backend/README.md).
