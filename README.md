# ⚡ AI Interview App (Pro 2.0)

An AI-powered technical interview preparation platform built with **React + Vite** (frontend), **Node.js + Express + MongoDB** (backend), and **Google Gemini 3.5 Flash AI** for intelligent question generation, real-time coaching, answer suggestions, and hiring feedback reports.

---

## ✨ Features & Highlights

### 🧠 Gemini AI & Custom Job Tailoring
- **Target Job Description / Resume Personalizer**: Paste a target job posting or candidate resume in interview setup to receive hyper-tailored questions focusing on specific skills required for that exact role.
- **AI Coaching & Suggestions**: Real-time evaluation of answers with strong points, missing points, and rewrite suggestions.
- **Follow-up Questions**: Generate dynamic live follow-up questions based on candidate responses.

### 🔊 Speech & STAR Method Formatting
- **Text-to-Speech (TTS) Voice Question Reader**: Listen to interview questions read out loud with natural voice speech synthesis using native Web APIs (`SpeechSynthesis`).
- **Voice Answer Input**: Speak your answers directly via Web Speech API (`SpeechRecognition`).
- **⭐ STAR Method Assistant**: One-click insertion of the **STAR framework** (`[Situation]`, `[Task]`, `[Action]`, `[Result]`) directly into answer fields to help structure answers.

### 🗄️ MongoDB Cloud Storage & Authentication
- **MongoDB Data Persistence**: Candidate accounts (`User` model) and interview session data (`Interview` model) are stored in MongoDB via Mongoose.
- **Candidate Data Isolation**: Each interview session is indexed by `userId` to filter progress metrics, dashboard charts, and history.

### 📄 Export Reports & Analytics
- **PDF & Markdown Exporters**: Download complete interview feedback reports as formatted `.md` markdown files or printable PDF reports.
- **Skill Strength Radar Chart**: Interactive `Recharts` radar chart tracking candidate proficiency in Technical Knowledge, Communication, Problem Solving, System Design, and STAR Structure.
- **Question Bank**: 100+ curated practice questions filterable by role, type, and difficulty — available offline.

### 🎨 2026 Modern Design & Dark Mode
- **🌙 Dark / Light Mode Toggle**: Seamless theme toggle in the navigation header with auto-detection of system preference (`prefers-color-scheme`) and `localStorage` persistence.
- **Rich Aesthetics**: Multi-color text gradients (`.gradient-text`), glassmorphic rounded cards (`.stat-card-glass`), Google Fonts (`Plus Jakarta Sans` & `Inter`), and micro-interactions.

---

## 🦄 Ponytail Engineering Skill Integration

This workspace adopts the **Ponytail** engineering principles ([DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail)) configured in `.agents/skills/ponytail/SKILL.md`:
- **YAGNI**: Write the minimum necessary code to fulfill user requirements reliably.
- **Reuse Existing Patterns**: Prefer standard utilities and CSS variables.
- **Native Platform Features**: Leverage browser native Web APIs (Web Speech, Web Storage, Fetch) over unnecessary npm packages.
- **Non-Negotiable Safety**: Maintain input validation, error handling, and data safety.

---

## 🗂 Project Structure

```
AI-Interview-App/
├── src/                    # React 19 Frontend
│   ├── App.jsx              # Application Routes
│   ├── Header.jsx           # Nav Bar + Dark/Light Theme Toggle
│   ├── Home.jsx              # Landing Page with Modern Hero & Cards
│   ├── Signin.jsx / Signup.jsx # MongoDB Auth Pages
│   ├── Interview.jsx         # Setup + TTS Reader + STAR Builder + Voice Input
│   ├── Result.jsx            # Feedback Report + PDF & Markdown Exporters
│   ├── History.jsx           # Candidate Interview History & Favorites
│   ├── Dashboard.jsx         # Progress Charts & Skill Strength Radar
│   ├── QuestionBank.jsx      # Curated Question Library
│   ├── questionBankData.js   # Question Dataset
│   ├── geminiApi.jsx         # Gemini 3.5 Flash Integration
│   ├── api.js                 # MongoDB REST Client
│   └── App.css               # Design System & Dark Mode Variables
├── backend/
│   ├── server.js              # Express REST API (Auth, Interviews, Stats)
│   ├── models/
│   │   ├── User.js            # Mongoose User Schema
│   │   └── Interview.js       # Mongoose Interview Schema (with userId)
│   └── package.json
├── .agents/
│   ├── AGENTS.md              # Workspace Ponytail Rules
│   └── skills/ponytail/       # Ponytail Agent Skill
├── package.json
└── vite.config.js
```

---

## 🚀 Quick Setup & Installation

### 1. Install Dependencies

```bash
npm install
cd backend && npm install && cd ..
```

### 2. Environment Variables

**Frontend** — create `.env` in the root directory:
```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```
> Get a free API key at [aistudio.google.com](https://aistudio.google.com/app/apikey)

**Backend** — create `backend/.env`:
```env
MONGO_URI=mongodb://127.0.0.1:27017/ai-interview-app
PORT=3001
```

### 3. Run Development Servers

Run frontend Vite dev server and backend Express server concurrently:
```bash
npm run dev
```

Or run them individually:
```bash
npm run frontend   # Vite Dev Server on http://localhost:5173
npm run backend    # Express Backend API on http://localhost:3001
```

Open your browser to **http://localhost:5173**!

---

## 🛠 Tech Stack

- **Frontend**: React 19, React Router 7, Vite 7, Recharts, Vanilla CSS (Dark Mode tokens).
- **Backend**: Node.js, Express, Mongoose, MongoDB.
- **AI**: Google Generative AI SDK (`@google/generative-ai` - Gemini 3.5 Flash).
- **Web APIs**: Web Speech API (`SpeechSynthesis` & `SpeechRecognition`), Web Storage API.
