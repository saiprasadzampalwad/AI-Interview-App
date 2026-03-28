import { Link } from "react-router-dom";

function Result() {
  const storedReport = localStorage.getItem("latestInterviewReport");
  const payload = storedReport ? JSON.parse(storedReport) : null;

  if (!payload) {
    return (
      <div className="page-shell">
        <section className="empty-state">
          <h2>No report yet</h2>
          <p>Start an interview first, then come back here for the Gemini feedback report.</p>
          <Link className="primary-btn inline-btn" to="/interview">
            Start interview
          </Link>
        </section>
      </div>
    );
  }

  const { form, report, questions, createdAt } = payload;

  return (
    <div className="page-shell">
      <section className="result-hero">
        <div>
          <span className="eyebrow">Feedback report</span>
          <h1>{form.role} interview review</h1>
          <p>
            {report.summary}
          </p>
        </div>

        <div className="score-card">
          <span>Overall score</span>
          <strong>{report.overallScore}/10</strong>
          <p>{report.hiringSignal}</p>
          <small>{new Date(createdAt).toLocaleString()}</small>
        </div>
      </section>

      <section className="results-grid">
        <div className="panel">
          <div className="panel-head">
            <h2>What went well</h2>
            <p>Strengths Gemini found in your answers.</p>
          </div>
          <ul className="feedback-list">
            {report.strengths.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Improve next</h2>
            <p>The biggest gaps to close before your next round.</p>
          </div>
          <ul className="feedback-list">
            {report.improvements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Next-step plan</h2>
          <p>Use this as your practice checklist.</p>
        </div>
        <ul className="feedback-list">
          {report.nextSteps.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="question-stack">
        {questions.map((item, index) => {
          const review =
            report.questionFeedback.find((entry) => entry.id === item.id) || {};

          return (
            <article key={item.id} className="question-card">
              <div className="question-topline">
                <span className="question-index">Question {index + 1}</span>
                <span className="question-skill">
                  {review.score ? `${review.score}/10` : item.skill}
                </span>
              </div>

              <h3>{item.question}</h3>
              <div className="answer-review">
                <div>
                  <strong>Your answer</strong>
                  <p>{item.answer || "No answer submitted."}</p>
                </div>
                <div>
                  <strong>Feedback</strong>
                  <p>{review.feedback || "No question-specific feedback returned."}</p>
                </div>
                <div>
                  <strong>Better answer idea</strong>
                  <p>{review.betterAnswerIdea || "Add a stronger example and clearer structure."}</p>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}

export default Result;
