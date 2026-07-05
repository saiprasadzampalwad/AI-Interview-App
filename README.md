# ⚡ AI Interview App (Enhanced)

An AI-powered interview practice platform built with React + Vite (frontend), Node.js + Express + MongoDB (backend), and Google Gemini AI for question generation, coaching, and feedback.

## ✨ What's New in This Version

- **History page** — every interview is saved, searchable, filterable, with favourites and delete
- **Dashboard page** — score trends, charts, role breakdown, type breakdown via Recharts
- **Question Bank** — 30+ curated offline questions by role/type/difficulty, no API needed
- **Per-question timer** — optional 3-minute countdown per question with visual warning states
- **Question navigation pills** — jump between questions, see answered status at a glance
- **Backend persistence** — interviews auto-save to MongoDB after generating a report
- **Tabbed results page** — Overview / Question-by-Question / Next Steps
- **Polished UI** — consistent design system, badges, score rings, progress bars

## 🗂 Project Structure

```
AI-Interview-App/
├── src/                    # React frontend
│   ├── App.jsx              # Routes
│   ├── Header.jsx           # Nav bar
│   ├── Home.jsx              # Landing page
│   ├── Signin.jsx / Signup.jsx
│   ├── Interview.jsx         # Setup + question answering + timer
│   ├── Result.jsx            # Feedback report (tabbed)
│   ├── History.jsx           # NEW — past interviews
│   ├── Dashboard.jsx         # NEW — charts & stats
│   ├── QuestionBank.jsx      # NEW — offline question library
│   ├── questionBankData.js   # NEW — static question dataset
│   ├── geminiApi.jsx         # Gemini AI calls
│   ├── api.js                 # NEW — backend REST client
│   └── App.css
├── backend/
│   ├── server.js              # Express API (CRUD + stats)
│   ├── models/Interview.js    # Mongoose schema
│   └── package.json
├── package.json
└── vite.config.js
```

## 🚀 Setup

### 1. Install dependencies

```bash
npm install
cd backend && npm install && cd ..
```

### 2. Configure environment variables

**Frontend** — create `.env` in the project root:
```
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```
Get a free key at https://aistudio.google.com/app/apikey

**Backend** — create `backend/.env`:
```
MONGO_URI=mongodb://localhost:27017/ai-interview-app
PORT=3001
```
Use a local MongoDB instance, or a free cluster from MongoDB Atlas (atlas.mongodb.com).

### 3. Run the app

Run both frontend and backend together:
```bash
npm run dev
```

Or separately:
```bash
npm run frontend   # Vite dev server on :5173
npm run backend    # Express API on :3001
```

Visit **http://localhost:5173**

## 📝 Notes

- The **History** and **Dashboard** pages require the backend + MongoDB to be running. If they're not connected, those pages will show a friendly error with instructions.
- The **Question Bank** works fully offline — no API key or backend needed.
- Authentication is local-only (stored in `localStorage`) — no server-side auth, matching the original app design.
- All AI features (question generation, suggestions, feedback) use the **Gemini 2.0 Flash** model via `@google/generative-ai`.

## 🛠 Tech Stack

- React 19 + React Router 7 + Vite 7
- Recharts (dashboard charts)
- Express + Mongoose + MongoDB
- Google Generative AI SDK (Gemini)
