import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", username: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");

  const handleChange = (e) => setForm((c) => ({ ...c, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.email || !form.username || !form.password || !form.confirmPassword) { setError("Please fill in all fields."); return; }
    if (form.password !== form.confirmPassword) { setError("Passwords do not match."); return; }
    if (form.password.length < 6) { setError("Password must be at least 6 characters."); return; }
    localStorage.setItem("user", JSON.stringify({ email: form.email, username: form.username, password: form.password }));
    navigate("/signin");
  };

  return (
    <div className="auth-container">
      <div className="auth-layout">
        <section className="auth-side">
          <div>
            <span className="eyebrow">New account</span>
            <h2>Set up your interview practice space.</h2>
            <p>Create your profile to start AI-powered mock interviews with structured feedback and progress tracking.</p>
          </div>
          <ul className="auth-points">
            <li>Free — no payment required</li>
            <li>Role-based interview questions via Gemini AI</li>
            <li>Full feedback report after every session</li>
          </ul>
        </section>
        <div className="auth-panel">
          <div className="auth-card">
            <p className="auth-kicker">Create your profile</p>
            <h2>Sign up for free</h2>
            <p className="auth-copy">Your account is stored locally. No server required.</p>
            <form onSubmit={handleSubmit}>
              <input name="email" type="email" placeholder="Email address" value={form.email} onChange={handleChange} required />
              <input name="username" placeholder="Username" value={form.username} onChange={handleChange} required />
              <input name="password" type="password" placeholder="Password (min 6 chars)" value={form.password} onChange={handleChange} required />
              <input name="confirmPassword" type="password" placeholder="Confirm password" value={form.confirmPassword} onChange={handleChange} required />
              {error && <p className="error-text">{error}</p>}
              <button type="submit">Create Account</button>
            </form>
            <p className="auth-switch" style={{ marginTop: "16px" }}>Already have an account? <Link to="/signin">Sign in</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;
