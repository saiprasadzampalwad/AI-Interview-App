import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import { loginUser } from "./api";

function Signin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Try MongoDB backend auth first
      const user = await loginUser({ email, password });
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("currentUser", JSON.stringify(user));
      navigate("/");
    } catch (err) {
      // Fallback to local storage if backend offline
      const savedUser = JSON.parse(localStorage.getItem("user") || "null");
      if (savedUser && savedUser.email === email && savedUser.password === password) {
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("currentUser", JSON.stringify(savedUser));
        navigate("/");
        return;
      }
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-layout">
        <section className="auth-side">
          <div>
            <span className="eyebrow">Member access</span>
            <h2>Return to your interview workspace.</h2>
            <p>Continue practicing with tailored questions, AI suggestions, and structured feedback stored safely in MongoDB.</p>
          </div>
          <ul className="auth-points">
            <li>Resume interview prep in one place</li>
            <li>Track your progress over time</li>
            <li>Review feedback without distraction</li>
          </ul>
        </section>
        <div className="auth-panel">
          <div className="auth-card">
            <p className="auth-kicker">Welcome back</p>
            <h2>Sign in to continue</h2>
            <p className="auth-copy">Access your interview workspace powered by MongoDB &amp; Gemini AI.</p>
            <form onSubmit={handleLogin}>
              <input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              {error && <p className="error-text">{error}</p>}
              <button type="submit" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>
            <p className="auth-switch" style={{ marginTop: "16px" }}>Don&apos;t have an account? <Link to="/signup">Sign up</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signin;
