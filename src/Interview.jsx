import { useMemo, useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  MISSING_API_KEY_MESSAGE,
  generateAnswerSuggestion,
  generateFeedbackReport,
  generateInterviewSession,
  generateFollowUpQuestion,
} from "./geminiApi";
import { createInterview } from "./api";

const initialForm = {
  role: "",
  experience: "",
  company: "",
  interviewType: "Technical",
  focusAreas: "",
  difficulty: "Intermediate",
  questionCount: 5,
  jobDescription: "",
};

const QUESTION_TIME = 180; // seconds per question default

function formatTime(secs) {
  const m = Math.floor(secs / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function Interview() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [session, setSession] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [activeQuestion, setActiveQuestion] = useState(0);
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [listeningId, setListeningId] = useState(null);
  const [speakingId, setSpeakingId] = useState(null);

  const timerRef = useRef(null);
  const questionRefs = useRef([]);
  const recognitionRef = useRef(null);

  const answeredCount = useMemo(() => questions.filter((q) => q.answer.trim()).length, [questions]);
  const completion = questions.length ? Math.round((answeredCount / questions.length) * 100) : 0;
  const isMissingApiKey = error === MISSING_API_KEY_MESSAGE;

  // Timer logic
  useEffect(() => {
    if (!sessionStarted || !timerEnabled || questions.length === 0) return;
    clearInterval(timerRef.current);
    setTimeLeft(QUESTION_TIME);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [activeQuestion, sessionStarted, timerEnabled, questions.length]);

  const updateField = (key, value) => setForm((c) => ({ ...c, [key]: value }));

  const updateAnswer = (id, value) =>
    setQuestions((c) => c.map((q) => (q.id === id ? { ...q, answer: value } : q)));

  // ── Text to Speech Question Reader ───────────────────────────────────────
  const handleSpeakQuestion = (id, text) => {
    if (!("speechSynthesis" in window)) {
      alert("Text-to-speech is not supported in your browser.");
      return;
    }
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  // ── STAR Method Answer Inserter ──────────────────────────────────────────
  const handleInsertStarTemplate = (id) => {
    const starTemplate = `[Situation]: Describe the context or challenge...
[Task]: Explain your responsibility...
[Action]: Detailed steps you took to address it...
[Result]: Concrete metrics or outcome achieved...`;

    setQuestions((c) =>
      c.map((q) => {
        if (q.id !== id) return q;
        const currentText = q.answer.trim();
        const newText = currentText ? `${currentText}\n\n${starTemplate}` : starTemplate;
        return { ...q, answer: newText };
      })
    );
  };

  // ── Voice answer via Web Speech API ──────────────────────────────────────
  const handleVoice = (questionId) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser doesn't support voice input. Try Chrome or Edge.");
      return;
    }
    if (listeningId === questionId) {
      recognitionRef.current?.stop();
      setListeningId(null);
      return;
    }
    recognitionRef.current?.stop();

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognitionRef.current = recognition;
    setListeningId(questionId);

    let finalTranscript = questions.find((q) => q.id === questionId)?.answer || "";

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalTranscript += t + " ";
        else interim = t;
      }
      updateAnswer(questionId, finalTranscript + interim);
    };
    recognition.onerror = () => setListeningId(null);
    recognition.onend = () => setListeningId(null);
    recognition.start();
  };

  // ── Follow-up question ────────────────────────────────────────────────────
  const handleFollowUp = async (questionId) => {
    const target = questions.find((q) => q.id === questionId);
    if (!target) return;
    setQuestions((c) => c.map((q) => (q.id === questionId ? { ...q, followUpLoading: true } : q)));
    try {
      const followUp = await generateFollowUpQuestion({
        role: form.role,
        question: target.question,
        answer: target.answer,
      });
      setQuestions((c) => c.map((q) => (q.id === questionId ? { ...q, followUp, followUpLoading: false } : q)));
    } catch (err) {
      setError(err.message);
      setQuestions((c) => c.map((q) => (q.id === questionId ? { ...q, followUpLoading: false } : q)));
    }
  };

  const handleGenerate = async () => {
    if (!form.role.trim() || !form.experience.trim()) {
      setError("Add a role and experience before generating questions.");
      return;
    }
    setError("");
    setIsGenerating(true);
    try {
      const gen = await generateInterviewSession(form);
      setSession(gen);
      setQuestions(
        gen.questions.map((q, i) => ({
          id: q.id || `q${i + 1}`,
          question: q.question,
          skill: q.skill || "General",
          intent: q.intent || "Assessing fundamentals",
          answerTip: q.answerTip || "Give a clear, specific example.",
          answer: "",
          suggestion: null,
          suggestionLoading: false,
          followUp: null,
          followUpLoading: false,
        }))
      );
      setActiveQuestion(0);
      setSessionStarted(true);
      setTimeout(() => questionRefs.current[0]?.scrollIntoView({ behavior: "smooth", block: "start" }), 300);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSuggestion = async (questionId) => {
    const target = questions.find((q) => q.id === questionId);
    if (!target) return;
    setQuestions((c) => c.map((q) => (q.id === questionId ? { ...q, suggestionLoading: true } : q)));
    try {
      const suggestion = await generateAnswerSuggestion({ role: form.role, question: target.question, answer: target.answer });
      setQuestions((c) => c.map((q) => (q.id === questionId ? { ...q, suggestion, suggestionLoading: false } : q)));
    } catch (err) {
      setError(err.message);
      setQuestions((c) => c.map((q) => (q.id === questionId ? { ...q, suggestionLoading: false } : q)));
    }
  };

  const handleAnalyze = async () => {
    if (!questions.length) { setError("Generate questions first."); return; }
    setError("");
    setIsAnalyzing(true);
    clearInterval(timerRef.current);
    try {
      const report = await generateFeedbackReport({ role: form.role, experience: form.experience, company: form.company, questions });

      let savedId = null;
      let backendSaved = false;

      try {
        const saved = await createInterview({
          role: form.role, experience: form.experience, company: form.company,
          interviewType: form.interviewType, focusAreas: form.focusAreas,
          difficulty: form.difficulty, questionCount: form.questionCount,
          headline: session?.headline, interviewTone: session?.interviewTone,
          prepChecklist: session?.prepChecklist,
          questions, feedbackReport: report,
        });
        savedId = saved._id;
        backendSaved = true;
      } catch (backendErr) {
        console.warn("Backend save failed, falling back to local storage:", backendErr.message);
      }

      const localId = savedId || `local_${Date.now()}`;
      const payload = {
        _id: localId,
        role: form.role, experience: form.experience, company: form.company,
        interviewType: form.interviewType, focusAreas: form.focusAreas,
        difficulty: form.difficulty, questionCount: form.questionCount,
        headline: session?.headline, interviewTone: session?.interviewTone,
        prepChecklist: session?.prepChecklist,
        questions, feedbackReport: report,
        favourite: false,
        createdAt: new Date().toISOString(),
        savedToBackend: backendSaved,
      };

      localStorage.setItem("latestInterviewReport", JSON.stringify(payload));
      const existingList = JSON.parse(localStorage.getItem("localInterviews") || "[]");
      existingList.unshift(payload);
      localStorage.setItem("localInterviews", JSON.stringify(existingList.slice(0, 200)));

      navigate("/result", { state: { id: localId, backendSaved } });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const goToQuestion = useCallback((idx) => {
    setActiveQuestion(idx);
    questionRefs.current[idx]?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const timerClass = timeLeft > 60 ? "" : timeLeft > 30 ? "warning" : "danger";

  return (
    <div className="page-shell">
      {/* Top bar */}
      <div className="interview-topbar">
        <div>
          <span className="eyebrow">Gemini AI Interview Copilot</span>
          <h1 style={{ margin: "10px 0 4px", fontSize: "clamp(1.5rem, 3vw, 2rem)", letterSpacing: "-0.03em" }}>
            Practice with AI-generated questions
          </h1>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
          {sessionStarted && timerEnabled && (
            <div className={`timer ${timerClass}`}>
              ⏱ {formatTime(timeLeft)}
            </div>
          )}
          <div className="status-card" style={{ padding: "14px 20px", minWidth: "160px" }}>
            <p className="status-label">Progress</p>
            <strong style={{ fontSize: "1.5rem" }}>{completion}%</strong>
            <div className="progress-wrap" style={{ marginTop: "8px" }}>
              <div className="progress-fill" style={{ width: `${completion}%` }} />
            </div>
            <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{answeredCount}/{questions.length || form.questionCount} answered</span>
          </div>
        </div>
      </div>

      {/* Question nav pills */}
      {questions.length > 0 && (
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
          {questions.map((q, i) => (
            <button
              key={q.id}
              onClick={() => goToQuestion(i)}
              style={{
                padding: "6px 14px", borderRadius: "999px", border: "1px solid",
                borderColor: i === activeQuestion ? "var(--brand)" : q.answer.trim() ? "var(--success)" : "var(--line)",
                background: i === activeQuestion ? "var(--brand-soft)" : q.answer.trim() ? "var(--success-soft)" : "var(--surface-soft)",
                color: i === activeQuestion ? "var(--brand-deep)" : q.answer.trim() ? "var(--success)" : "var(--muted)",
                fontWeight: 700, fontSize: "0.82rem", cursor: "pointer",
              }}
            >
              Q{i + 1} {q.answer.trim() ? "✓" : ""}
            </button>
          ))}
        </div>
      )}

      <section className="workspace-grid">
        {/* Setup panel */}
        <div className="panel">
          <div className="panel-head">
            <h2>Interview Setup</h2>
            <p>Configure your mock interview session.</p>
          </div>
          <div className="form-grid">
            <label>Role *<input value={form.role} placeholder="Frontend Developer" onChange={(e) => updateField("role", e.target.value)} /></label>
            <label>Experience *<input value={form.experience} placeholder="2 years" onChange={(e) => updateField("experience", e.target.value)} /></label>
            <label>Target Company<input value={form.company} placeholder="Google, startup, or leave blank" onChange={(e) => updateField("company", e.target.value)} /></label>
            <label>Interview Type
              <select value={form.interviewType} onChange={(e) => updateField("interviewType", e.target.value)}>
                <option>Technical</option>
                <option>Behavioral</option>
                <option>System Design</option>
                <option>HR Round</option>
                <option>Mixed</option>
              </select>
            </label>
            <label>Difficulty
              <select value={form.difficulty} onChange={(e) => updateField("difficulty", e.target.value)}>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </label>
            <label>Number of Questions
              <select value={form.questionCount} onChange={(e) => updateField("questionCount", Number(e.target.value))}>
                <option value={3}>3</option>
                <option value={4}>4</option>
                <option value={5}>5</option>
                <option value={6}>6</option>
                <option value={8}>8</option>
                <option value={10}>10</option>
              </select>
            </label>
            <label className="full-span">Focus Areas
              <textarea value={form.focusAreas} placeholder="React, APIs, system design, communication..." onChange={(e) => updateField("focusAreas", e.target.value)} style={{ minHeight: "70px" }} />
            </label>
            <label className="full-span">
              🎯 Paste Target Job Description or Resume (Optional)
              <textarea
                value={form.jobDescription}
                placeholder="Paste key responsibilities or resume skills to generate ultra-tailored questions..."
                onChange={(e) => updateField("jobDescription", e.target.value)}
                style={{ minHeight: "85px" }}
              />
            </label>
          </div>

          {/* Timer toggle */}
          <label style={{ display: "flex", alignItems: "center", gap: "10px", margin: "14px 0", cursor: "pointer", fontSize: "0.9rem", fontWeight: 600 }}>
            <input type="checkbox" checked={timerEnabled} onChange={(e) => setTimerEnabled(e.target.checked)} style={{ width: "auto", accentColor: "var(--brand)" }} />
            Enable per-question timer (3 min)
          </label>

          <button className="primary-btn" style={{ width: "100%" }} onClick={handleGenerate} disabled={isGenerating}>
            {isGenerating ? "⏳ Generating questions..." : "⚡ Generate Interview"}
          </button>

          {isMissingApiKey && (
            <div className="setup-box">
              <h3>🔑 Gemini API key needed</h3>
              <p>Create a <code>.env</code> file in the project root with:</p>
              <pre className="setup-code">VITE_GEMINI_API_KEY=your_gemini_api_key_here</pre>
              <ol className="setup-steps">
                <li>Go to <strong>aistudio.google.com</strong> and get a free API key</li>
                <li>Create <code>.env</code> in the <code>AI-Interview-App</code> folder</li>
                <li>Paste the key and run <code>npm run dev</code> again</li>
              </ol>
            </div>
          )}
          {error && !isMissingApiKey && <p className="error-text">⚠ {error}</p>}
        </div>

        {/* Tips panel */}
        <div className="panel secondary-panel">
          <div className="panel-head">
            <h2>Session Overview</h2>
            <p>Your interview details and prep tips.</p>
          </div>

          <div className="session-summary">
            <h3 style={{ margin: "0 0 6px" }}>{session?.headline || "Your interview details will appear here."}</h3>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.93rem" }}>{session?.interviewTone || "Generate questions to see the session tone."}</p>
          </div>
          <div className="checklist" style={{ marginTop: "16px" }}>
            {(session?.prepChecklist || [
              "Enter your role and experience level.",
              "Paste a job description for tailored questions.",
              "Use STAR template to structure behavioral answers.",
              "Listen to questions with AI Voice Reader.",
              "Review your feedback report after completing all questions.",
            ]).map((item) => (
              <div key={item} className="checklist-item">
                <span className="check-badge">✓</span>
                <p>{item}</p>
              </div>
            ))}
          </div>

          {questions.length > 0 && (
            <div style={{ marginTop: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", color: "var(--muted)", marginBottom: "6px" }}>
                <span>Questions answered</span>
                <span>{answeredCount} / {questions.length}</span>
              </div>
              <div className="progress-wrap">
                <div className="progress-fill" style={{ width: `${completion}%` }} />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Questions */}
      <section className="question-stack">
        {questions.map((item, index) => (
          <article
            key={item.id}
            className="question-card"
            ref={(el) => (questionRefs.current[index] = el)}
            style={{ border: index === activeQuestion ? "2px solid rgba(29,78,216,0.35)" : undefined }}
            onClick={() => setActiveQuestion(index)}
          >
            <div className="question-topline">
              <span className="question-index">Question {index + 1}</span>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <span className="question-skill">{item.skill}</span>
                {item.answer.trim() && <span style={{ fontSize: "0.8rem", color: "var(--success)", fontWeight: 700 }}>✓ Answered</span>}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
              <h3 style={{ margin: "0 0 6px", fontSize: "1.05rem", lineHeight: 1.5, flex: 1 }}>{item.question}</h3>
              {/* TTS Voice button */}
              <button
                type="button"
                className={speakingId === item.id ? "primary-btn" : "ghost-btn"}
                style={{ fontSize: "0.8rem", padding: "6px 12px", whiteSpace: "nowrap" }}
                onClick={(e) => { e.stopPropagation(); handleSpeakQuestion(item.id, item.question); }}
                title="Read question out loud"
              >
                {speakingId === item.id ? "🔊 Stop Voice" : "🔊 Listen"}
              </button>
            </div>

            <p className="question-intent">{item.intent}</p>

            <div className="tip-box">
              <strong style={{ fontSize: "0.82rem", display: "block", marginBottom: "4px" }}>💡 Answer Tip</strong>
              <p style={{ margin: 0 }}>{item.answerTip}</p>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "12px 0 6px" }}>
              <label style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--muted)" }}>Your Answer:</label>
              <button
                type="button"
                className="ghost-btn"
                style={{ fontSize: "0.78rem", padding: "4px 10px", color: "var(--brand)" }}
                onClick={(e) => { e.stopPropagation(); handleInsertStarTemplate(item.id); }}
                title="Insert STAR method format guide"
              >
                ⭐ Insert STAR Template
              </button>
            </div>

            <textarea
              className="answer-box"
              value={item.answer}
              placeholder="Write your answer here or click '⭐ Insert STAR Template'..."
              onChange={(e) => updateAnswer(item.id, e.target.value)}
            />

            <div className="question-actions">
              <span className="char-count">{item.answer.length} chars</span>
              {/* Voice input */}
              <button
                className={listeningId === item.id ? "primary-btn" : "ghost-btn"}
                style={{ padding: "8px 14px" }}
                onClick={(e) => { e.stopPropagation(); handleVoice(item.id); }}
                title="Speak your answer"
              >
                {listeningId === item.id ? "🔴 Stop Recording" : "🎤 Voice Answer"}
              </button>
              {listeningId === item.id && (
                <span style={{ fontSize: "0.82rem", color: "var(--danger)", animation: "pulse 1s infinite" }}>
                  Listening...
                </span>
              )}
              {/* Follow-up */}
              <button
                className="ghost-btn"
                onClick={(e) => { e.stopPropagation(); handleFollowUp(item.id); }}
                disabled={item.followUpLoading}
              >
                {item.followUpLoading ? "⏳ Thinking..." : "🔁 Follow-up Q"}
              </button>
              {/* AI suggestion */}
              <button
                className="ghost-btn"
                onClick={(e) => { e.stopPropagation(); handleSuggestion(item.id); }}
                disabled={item.suggestionLoading}
              >
                {item.suggestionLoading ? "⏳ Thinking..." : "💡 AI Suggestion"}
              </button>
            </div>

            {/* Follow-up question box */}
            {item.followUp && (
              <div style={{
                margin: "14px 0 0",
                padding: "16px 18px",
                borderRadius: "16px",
                background: "rgba(109,40,217,0.06)",
                border: "1px solid rgba(109,40,217,0.2)",
              }}>
                <strong style={{ fontSize: "0.82rem", color: "var(--purple)", display: "block", marginBottom: "6px" }}>
                  🔁 Follow-up Question
                </strong>
                <p style={{ margin: 0, fontWeight: 600, lineHeight: 1.6 }}>{item.followUp}</p>
              </div>
            )}

            {item.suggestion && (
              <div className="suggestion-box">
                <h4>🤖 AI Suggestion</h4>
                <p style={{ marginBottom: "12px" }}>{item.suggestion.suggestion}</p>
                <div className="suggestion-grid">
                  <div style={{ background: "var(--success-soft)", padding: "12px 14px", borderRadius: "14px" }}>
                    <strong style={{ fontSize: "0.82rem", color: "var(--success)", display: "block", marginBottom: "6px" }}>✅ Strong Points</strong>
                    <ul style={{ margin: 0, paddingLeft: "16px", color: "var(--success)", fontSize: "0.9rem" }}>
                      {item.suggestion.strongPoints.map((p) => <li key={p}>{p}</li>)}
                    </ul>
                  </div>
                  <div style={{ background: "var(--warning-soft)", padding: "12px 14px", borderRadius: "14px" }}>
                    <strong style={{ fontSize: "0.82rem", color: "var(--warning)", display: "block", marginBottom: "6px" }}>⚠ Missing Points</strong>
                    <ul style={{ margin: 0, paddingLeft: "16px", color: "var(--warning)", fontSize: "0.9rem" }}>
                      {item.suggestion.missingPoints.map((p) => <li key={p}>{p}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Next question button */}
            {index < questions.length - 1 && (
              <button
                className="ghost-btn"
                style={{ marginTop: "12px", width: "100%", justifyContent: "center" }}
                onClick={(e) => { e.stopPropagation(); goToQuestion(index + 1); }}
              >
                Next Question →
              </button>
            )}
          </article>
        ))}
      </section>

      {questions.length > 0 && (
        <div className="analyze-bar">
          <div>
            <h3>Ready for your full feedback report?</h3>
            <p>Gemini AI will score every answer and give you strengths, improvements, and next steps.</p>
          </div>
          <button className="primary-btn" onClick={handleAnalyze} disabled={isAnalyzing}>
            {isAnalyzing ? "⏳ Analyzing..." : "📊 Generate Feedback Report"}
          </button>
        </div>
      )}
    </div>
  );
}

export default Interview;
