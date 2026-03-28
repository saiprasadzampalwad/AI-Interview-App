import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MISSING_GEMINI_KEY_MESSAGE,
  generateAnswerSuggestion,
  generateFeedbackReport,
  generateInterviewSession,
} from "./geminiApi";

const initialForm = {
  role: "",
  experience: "",
  company: "",
  interviewType: "Technical",
  focusAreas: "",
  difficulty: "Intermediate",
  questionCount: 5,
};

function Interview() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [session, setSession] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");

  const answeredCount = useMemo(
    () => questions.filter((item) => item.answer.trim()).length,
    [questions]
  );

  const completion = questions.length
    ? Math.round((answeredCount / questions.length) * 100)
    : 0;
  const isMissingApiKey = error === MISSING_GEMINI_KEY_MESSAGE;

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const updateAnswer = (id, value) => {
    setQuestions((current) =>
      current.map((item) =>
        item.id === id ? { ...item, answer: value } : item
      )
    );
  };

  const handleGenerate = async () => {
    if (!form.role.trim() || !form.experience.trim()) {
      setError("Add a role and experience before generating questions.");
      return;
    }

    setError("");
    setIsGenerating(true);

    try {
      const generatedSession = await generateInterviewSession(form);
      setSession(generatedSession);
      setQuestions(
        generatedSession.questions.map((item, index) => ({
          id: item.id || `q${index + 1}`,
          question: item.question,
          skill: item.skill || "General",
          intent: item.intent || "Assessing fundamentals",
          answerTip: item.answerTip || "Give a clear, specific example.",
          answer: "",
          suggestion: null,
          suggestionLoading: false,
        }))
      );
    } catch (generationError) {
      setError(generationError.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSuggestion = async (questionId) => {
    const target = questions.find((item) => item.id === questionId);

    if (!target) {
      return;
    }

    setQuestions((current) =>
      current.map((item) =>
        item.id === questionId ? { ...item, suggestionLoading: true } : item
      )
    );

    try {
      const suggestion = await generateAnswerSuggestion({
        role: form.role,
        question: target.question,
        answer: target.answer,
      });

      setQuestions((current) =>
        current.map((item) =>
          item.id === questionId
            ? { ...item, suggestion, suggestionLoading: false }
            : item
        )
      );
    } catch (suggestionError) {
      setError(suggestionError.message);
      setQuestions((current) =>
        current.map((item) =>
          item.id === questionId
            ? { ...item, suggestionLoading: false }
            : item
        )
      );
    }
  };

  const handleAnalyze = async () => {
    if (!questions.length) {
      setError("Generate questions first so there is something to evaluate.");
      return;
    }

    setError("");
    setIsAnalyzing(true);

    try {
      const report = await generateFeedbackReport({
        role: form.role,
        experience: form.experience,
        company: form.company,
        questions,
      });

      localStorage.setItem(
        "latestInterviewReport",
        JSON.stringify({
          form,
          session,
          questions,
          report,
          createdAt: new Date().toISOString(),
        })
      );

      navigate("/result");
    } catch (analysisError) {
      setError(analysisError.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="page-shell">
      <section className="interview-hero">
        <div>
          <span className="eyebrow">Gemini Interview Copilot</span>
          <h1>Practice with AI-generated questions, suggestions, and feedback.</h1>
          <p>
            Build a custom mock interview, draft your answers, ask for answer
            coaching, and get a full feedback report in one flow.
          </p>
        </div>

        <div className="status-card">
          <p className="status-label">Session progress</p>
          <strong>{completion}% complete</strong>
          <span>{answeredCount} of {questions.length || form.questionCount} answers drafted</span>
        </div>
      </section>

      <section className="workspace-grid">
        <div className="panel">
          <div className="panel-head">
            <h2>Interview setup</h2>
            <p>Shape the interview to match your target role.</p>
          </div>

          <div className="form-grid">
            <label>
              Role
              <input
                value={form.role}
                placeholder="Frontend Developer"
                onChange={(event) => updateField("role", event.target.value)}
              />
            </label>

            <label>
              Experience
              <input
                value={form.experience}
                placeholder="2 years"
                onChange={(event) => updateField("experience", event.target.value)}
              />
            </label>

            <label>
              Target company
              <input
                value={form.company}
                placeholder="Google, startup, or leave blank"
                onChange={(event) => updateField("company", event.target.value)}
              />
            </label>

            <label>
              Interview type
              <select
                value={form.interviewType}
                onChange={(event) => updateField("interviewType", event.target.value)}
              >
                <option>Technical</option>
                <option>Behavioral</option>
                <option>System Design</option>
                <option>HR Round</option>
                <option>Mixed</option>
              </select>
            </label>

            <label>
              Difficulty
              <select
                value={form.difficulty}
                onChange={(event) => updateField("difficulty", event.target.value)}
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </label>

            <label>
              Number of questions
              <select
                value={form.questionCount}
                onChange={(event) => updateField("questionCount", Number(event.target.value))}
              >
                <option value={4}>4</option>
                <option value={5}>5</option>
                <option value={6}>6</option>
                <option value={8}>8</option>
              </select>
            </label>

            <label className="full-span">
              Focus areas
              <textarea
                value={form.focusAreas}
                placeholder="React, APIs, problem solving, communication, system design..."
                onChange={(event) => updateField("focusAreas", event.target.value)}
              />
            </label>
          </div>

          <button
            className="primary-btn"
            onClick={handleGenerate}
            disabled={isGenerating}
          >
            {isGenerating ? "Generating..." : "Generate interview"}
          </button>

          {isMissingApiKey ? (
            <div className="setup-box">
              <h3>Gemini API key needed</h3>
              <p>
                Add your Gemini key in a `.env` file at the project root, then
                restart the app.
              </p>
              <pre className="setup-code">VITE_GEMINI_API_KEY=your_gemini_api_key_here</pre>
              <ol className="setup-steps">
                <li>Create a `.env` file in `AI-Interview-App`.</li>
                <li>Paste your Gemini API key in the format above.</li>
                <li>Stop the app and run `npm run dev` again.</li>
              </ol>
            </div>
          ) : null}

          {error && !isMissingApiKey ? <p className="error-text">{error}</p> : null}
        </div>

        <div className="panel secondary-panel">
          <div className="panel-head">
            <h2>Practice tips</h2>
            <p>Simple tips to help you start your interview practice.</p>
          </div>

          <div className="session-summary">
            <h3>{session?.headline || "Your interview details will show here."}</h3>
            <p>{session?.interviewTone || "Generate questions to see what kind of interview you will practice."}</p>
          </div>

          <div className="checklist">
            {(session?.prepChecklist || [
              "Enter your role and experience.",
              "Add topics you want to practice.",
              "Use suggestions if you need help with answers.",
            ]).map((item) => (
              <div key={item} className="checklist-item">
                <span className="check-badge">+</span>
                <p>{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="question-stack">
        {questions.map((item, index) => (
          <article key={item.id} className="question-card">
            <div className="question-topline">
              <span className="question-index">Question {index + 1}</span>
              <span className="question-skill">{item.skill}</span>
            </div>

            <h3>{item.question}</h3>
            <p className="question-intent">{item.intent}</p>

            <div className="tip-box">
              <strong>Answer tip</strong>
              <p>{item.answerTip}</p>
            </div>

            <textarea
              className="answer-box"
              value={item.answer}
              placeholder="Write your answer here..."
              onChange={(event) => updateAnswer(item.id, event.target.value)}
            />

            <div className="question-actions">
              <button
                className="ghost-btn"
                onClick={() => handleSuggestion(item.id)}
                disabled={item.suggestionLoading}
              >
                {item.suggestionLoading ? "Thinking..." : "Get suggestion"}
              </button>
            </div>

            {item.suggestion ? (
              <div className="suggestion-box">
                <h4>AI suggestion</h4>
                <p>{item.suggestion.suggestion}</p>
                <div className="suggestion-grid">
                  <div>
                    <strong>Strong points</strong>
                    <ul>
                      {item.suggestion.strongPoints.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <strong>Missing points</strong>
                    <ul>
                      {item.suggestion.missingPoints.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : null}
          </article>
        ))}
      </section>

      {questions.length ? (
        <div className="analyze-bar">
          <div>
            <h3>Ready for the final review?</h3>
            <p>
              Gemini will score your answers, highlight strengths, and suggest the
              next improvements.
            </p>
          </div>

          <button
            className="primary-btn"
            onClick={handleAnalyze}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? "Analyzing..." : "Generate feedback"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default Interview;
