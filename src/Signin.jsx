import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";

function Signin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (event) => {
    event.preventDefault();

    const savedUser = JSON.parse(localStorage.getItem("user") || "null");

    if (!savedUser) {
      setError("No account found yet. Please sign up first.");
      return;
    }

    if (savedUser.email !== email || savedUser.password !== password) {
      setError("Email or password is incorrect.");
      return;
    }

    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("currentUser", JSON.stringify(savedUser));
    setError("");
    navigate("/");
  };

  return (
    <div className="auth-container auth-theme signin-theme">
      <div className="auth-layout">
        <section className="auth-side">
          <div>
            <span className="eyebrow">Member access</span>
            <h2>Return to your interview workspace.</h2>
            <p>
              Continue practicing with tailored questions, answer suggestions,
              and a cleaner review flow built around OpenAI.
            </p>
          </div>

          <ul className="auth-points">
            <li>Resume interview prep in one place</li>
            <li>Keep your mock sessions simple and organized</li>
            <li>Review feedback without visual clutter</li>
          </ul>
        </section>

        <div className="auth-panel">
          <div className="auth-card">
            <p className="auth-kicker">Welcome back</p>
            <h2>Sign in to continue</h2>
            <p className="auth-copy">
              Access your interview workspace and continue practicing with OpenAI.
            </p>

            <form onSubmit={handleLogin}>
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />

              {error ? <p className="error-text auth-error">{error}</p> : null}

              <button type="submit">Login</button>
            </form>

            <p className="auth-switch">
              Don&apos;t have an account? <Link to="/signup">Sign up</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signin;
