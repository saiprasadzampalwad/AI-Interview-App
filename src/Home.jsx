import { useNavigate, Link } from "react-router-dom";

const FEATURES = [
  { icon: "🎯", title: "Role-Specific Intelligence", desc: "Tailored questions for any role, experience level, or job description using Gemini 3.5 Flash AI." },
  { icon: "⏱️", title: "Smart Timed Sessions", desc: "Built-in per-question timers to simulate real tech interview pressure and pacing." },
  { icon: "⭐", title: "STAR Method Assistant", desc: "Interactive STAR framework builder to structure behavioral & technical answers cleanly." },
  { icon: "🔊", title: "AI Text-to-Speech Voice", desc: "Listen to questions read out loud with natural voice speech synthesis." },
  { icon: "📊", title: "Hiring Signal Scoring", desc: "Overall hiring score, detailed breakdown, strengths, and actionable improvements." },
  { icon: "📝", title: "PDF & Markdown Export", desc: "Download full feedback reports as PDF documents or Markdown files for offline review." },
  { icon: "📈", title: "Progress Dashboard", desc: "Skill strength radar charts, average scores, and role breakdown statistics." },
  { icon: "🗄️", title: "MongoDB Cloud Persistence", desc: "All user accounts, sessions, and history stored safely on MongoDB." },
];

function Home() {
  const navigate = useNavigate();
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  const username = currentUser?.username || "there";

  return (
    <div className="home">
      <section className="hero">
        <div className="home-hero-content">
          {isLoggedIn ? (
            <>
              <span className="eyebrow">✨ Welcome back, Candidate</span>
              <h1 className="gradient-text">Hello, {username} 👋</h1>
              <p>Ready to master your next technical interview? Pick up where you left off, practice custom job descriptions, or analyze your progress dashboard.</p>
              <div style={{ display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap", marginTop: "24px" }}>
                <button className="start-btn" onClick={() => navigate("/interview")}>⚡ Start Practice Session →</button>
                <Link className="ghost-btn" to="/dashboard">📊 View Dashboard</Link>
                <Link className="ghost-btn" to="/history">📁 Interview History</Link>
              </div>
            </>
          ) : (
            <>
              <span className="eyebrow">🚀 Gemini AI Interview Copilot</span>
              <h1 className="gradient-text">Ace your next tech interview with confidence</h1>
              <p>
                Practice with a Gemini-powered AI interviewer. Get tailored questions from job descriptions, real-time STAR suggestions, speech question reading, and instant feedback reports.
              </p>
              <div style={{ display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap", marginTop: "24px" }}>
                <button className="start-btn" onClick={() => navigate("/signup")}>Get Started Free →</button>
                <Link className="ghost-btn" to="/signin">Sign In to Account</Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Stats strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px", padding: "12px 0 40px" }}>
        {[
          ["100+", "Curated Tech Questions", "🎯"],
          ["Gemini AI", "Real-Time Feedback", "⚡"],
          ["STAR", "Answer Structuring", "⭐"],
          ["MongoDB", "Cloud Persistence", "🗄️"],
        ].map(([val, label, icon]) => (
          <div key={label} className="stat-card-glass">
            <div style={{ fontSize: "1.6rem", marginBottom: "4px" }}>{icon}</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 800, letterSpacing: "-0.03em", color: "var(--brand)" }}>{val}</div>
            <div style={{ fontSize: "0.82rem", color: "var(--muted)", marginTop: "2px", fontWeight: 600 }}>{label}</div>
          </div>
        ))}
      </div>

      <section className="features">
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <span className="eyebrow">Engineered for Success</span>
          <h2 style={{ fontSize: "2.2rem", letterSpacing: "-0.03em", margin: "10px 0 0" }}>Everything you need to prepare</h2>
        </div>
        <div className="feature-grid">
          {FEATURES.map((f) => (
            <article className="feature-card-modern" key={f.title}>
              <div className="feature-icon-badge">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: "20px 0 60px" }}>
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <span className="eyebrow">4 Simple Steps</span>
          <h2 style={{ fontSize: "2.2rem", letterSpacing: "-0.03em", margin: "10px 0 0" }}>How it works</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px" }}>
          {[
            ["1", "Sign Up Free", "Create your candidate profile backed by MongoDB cloud storage."],
            ["2", "Set Up Session", "Paste target job descriptions, select role, difficulty, and focus areas."],
            ["3", "Answer & Practice", "Listen to questions with TTS, write using STAR templates, or use voice input."],
            ["4", "Get Full Report", "Receive detailed scores, strengths, PDF/Markdown export, and next steps."],
          ].map(([num, title, desc]) => (
            <div key={num} className="step-card-modern">
              <div className="step-number">{num}</div>
              <h3 style={{ margin: "12px 0 6px", fontSize: "1.05rem" }}>{title}</h3>
              <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.92rem", lineHeight: 1.65 }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="footer" style={{ textAlign: "center", borderTop: "1px solid var(--line)", paddingTop: "28px" }}>
        <p>© 2026 Saiprasad Zampalwad · AI Interview Preparation Platform · Powered by Gemini AI &amp; MongoDB</p>
      </footer>
    </div>
  );
}

export default Home;
