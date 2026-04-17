import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  const username = currentUser?.username || "User";

  const startInterview = () => {
    navigate(isLoggedIn ? "/interview" : "/signin");
  };

  return (
    <div className="home">
      <section className="hero">
        <div className="home-hero-content">
          {isLoggedIn ? (
            <>
              <span className="eyebrow">Dashboard</span>
              <h1>Hello, {username}</h1>
              <p>
                Build a focused mock interview, answer each question, and review
                feedback in one place.
              </p>
              <button className="start-btn" onClick={startInterview}>
                Continue to interview
              </button>
            </>
          ) : (
            <>
              <span className="eyebrow">Interview Preparation</span>
              <h1>Practice interviews with a calm, focused AI workspace.</h1>
              <p>
                Create role-based interview sessions with OpenAI, write stronger
                responses, get instant answer suggestions, and review thoughtful
                feedback in one clean workflow.
              </p>
              <button className="start-btn" onClick={startInterview}>
                Start practice
              </button>
            </>
          )}
        </div>
      </section>

      <section className="features">
        <h2>What you can do</h2>
        <div className="feature-grid">
          <article className="feature-card">
            <h3>Generate focused questions</h3>
            <p>
              Choose role, difficulty, interview type, and skill areas for a
              sharper mock round.
            </p>
          </article>
          <article className="feature-card">
            <h3>Draft answers in one place</h3>
            <p>
              Write every response directly inside the interview workspace
              instead of juggling tabs.
            </p>
          </article>
          <article className="feature-card">
            <h3>Ask for suggestions</h3>
            <p>
              Get instant coaching on each answer, including strong points and
              what is still missing.
            </p>
          </article>
          <article className="feature-card">
            <h3>Review structured feedback</h3>
            <p>
              See your score, strengths, improvement areas, and better answer
              ideas question by question.
            </p>
          </article>
        </div>
      </section>

      <footer className="footer">
        <p>Copyright 2026 AI Interview Preparation Platform</p>
      </footer>
    </div>
  );
}

export default Home;
