import { useNavigate, Link } from "react-router-dom";

const FEATURES = [
  { icon: "🎯", title: "Role-Specific Questions", desc: "Tailored questions for any role, experience level, and tech stack using Gemini AI." },
  { icon: "⏱️", title: "Timed Sessions", desc: "Built-in per-question timer to simulate real interview pressure." },
  { icon: "💡", title: "AI Suggestions", desc: "Get instant coaching on each answer — strong points, missing points, and rewrite guidance." },
  { icon: "📊", title: "Detailed Scoring", desc: "Receive an overall score and per-question feedback with a hiring signal assessment." },
  { icon: "📁", title: "Interview History", desc: "All your past sessions saved. Filter, review, favourite, and delete anytime." },
  { icon: "📈", title: "Progress Dashboard", desc: "Track your improvement over time with charts and performance stats." },
  { icon: "📚", title: "Question Bank", desc: "Browse 100+ curated questions by role, type, and difficulty — even offline." },
  { icon: "🔐", title: "Local Auth", desc: "Simple sign-up and login stored locally — no server needed for accounts." },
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
              <span className="eyebrow">Welcome back</span>
              <h1>Hello, {username} 👋</h1>
              <p>Pick up where you left off. Start a new practice session, review past interviews, or check your dashboard.</p>
              <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap", marginTop: "18px" }}>
                <button className="start-btn" onClick={() => navigate("/interview")}>Start Practice →</button>
                <Link className="signin" to="/dashboard">View Dashboard</Link>
                <Link className="signin" to="/history">View History</Link>
              </div>
            </>
          ) : (
            <>
              <span className="eyebrow">AI-Powered Interview Practice</span>
              <h1>Ace your next tech interview</h1>
              <p>
                Practice with a Gemini AI interviewer. Get tailored questions, real-time suggestions, per-question scores, and a full feedback report — all in one clean workflow.
              </p>
              <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap", marginTop: "18px" }}>
                <button className="start-btn" onClick={() => navigate("/signup")}>Get Started Free →</button>
                <Link className="signin" to="/signin">Sign In</Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Stats strip */}
      <div style={{ display: "flex", gap: "20px", justifyContent: "center", flexWrap: "wrap", padding: "8px 0 36px" }}>
        {[["100+", "Practice Questions"], ["5", "Interview Types"], ["AI", "Instant Feedback"], ["Free", "No Sign-up Cost"]].map(([val, label]) => (
          <div key={label} style={{ textAlign: "center", padding: "18px 28px", background: "rgba(255,255,255,0.85)", border: "1px solid rgba(255,255,255,0.75)", borderRadius: "20px", boxShadow: "var(--shadow-sm)" }}>
            <div style={{ fontSize: "1.8rem", fontWeight: 800, letterSpacing: "-0.03em", color: "var(--brand)" }}>{val}</div>
            <div style={{ fontSize: "0.82rem", color: "var(--muted)", marginTop: "2px" }}>{label}</div>
          </div>
        ))}
      </div>

      <section className="features">
        <h2>Everything you need to prepare</h2>
        <div className="feature-grid">
          {FEATURES.map((f) => (
            <article className="feature-card" key={f.title}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: "10px 0 60px" }}>
        <h2 style={{ fontSize: "1.9rem", letterSpacing: "-0.03em", marginBottom: "28px" }}>How it works</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px" }}>
          {[
            ["1", "Sign Up", "Create your free local account in seconds."],
            ["2", "Set Up Interview", "Choose your role, difficulty, and focus areas."],
            ["3", "Answer Questions", "Write answers and get AI coaching per question."],
            ["4", "Get Report", "Receive full score, strengths, improvements, and next steps."],
          ].map(([num, title, desc]) => (
            <div key={num} style={{ background: "rgba(255,255,255,0.88)", border: "1px solid rgba(255,255,255,0.75)", borderRadius: "22px", padding: "24px", boxShadow: "var(--shadow-sm)" }}>
              <div style={{ width: "40px", height: "40px", borderRadius: "12px", background: "linear-gradient(135deg, var(--brand), var(--brand-deep))", color: "white", display: "grid", placeItems: "center", fontWeight: 800, fontSize: "1.1rem", marginBottom: "14px" }}>{num}</div>
              <h3 style={{ margin: "0 0 6px", fontSize: "1rem" }}>{title}</h3>
              <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.92rem", lineHeight: 1.65 }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="footer">
        <p>© 2026 AI Interview Preparation Platform · Built with Gemini AI</p>
      </footer>
    </div>
  );
}

export default Home;
