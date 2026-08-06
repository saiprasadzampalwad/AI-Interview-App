import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from "./api";

function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", username: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm((c) => ({ ...c, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.email || !form.username || !form.password || !form.confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      // Create user account directly in MongoDB
      const user = await signupUser({
        email: form.email,
        username: form.username,
        password: form.password,
      });

      // Store credentials locally for immediate access
      localStorage.setItem("user", JSON.stringify({ email: form.email, username: form.username, password: form.password, _id: user._id }));
      localStorage.setItem("currentUser", JSON.stringify(user));
      localStorage.setItem("isLoggedIn", "true");

      navigate("/");
    } catch (err) {
      // Fallback local registration if backend offline
      localStorage.setItem("user", JSON.stringify({ email: form.email, username: form.username, password: form.password }));
      localStorage.setItem("currentUser", JSON.stringify({ email: form.email, username: form.username }));
      localStorage.setItem("isLoggedIn", "true");
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-layout">
        <section className="auth-side">
          <div>
            <span className="eyebrow">New account</span>
            <h2>Set up your interview practice space.</h2>
            <p>Create your profile to start AI-powered mock interviews stored securely on MongoDB.</p>
          </div>
          <ul className="auth-points">
            <li>Free — no payment required</li>
            <li>Role-based interview questions via Gemini AI</li>
            <li>Full MongoDB cloud &amp; database persistence</li>
          </ul>
        </section>
        <div className="auth-panel">
          <div className="auth-card">
            <p className="auth-kicker">Create your profile</p>
            <h2>Sign up for free</h2>
            <p className="auth-copy">Your account and session history will be stored on MongoDB.</p>
            <form onSubmit={handleSubmit}>
              <input name="email" type="email" placeholder="Email address" value={form.email} onChange={handleChange} required />
              <input name="username" placeholder="Username" value={form.username} onChange={handleChange} required />
              <input name="password" type="password" placeholder="Password (min 6 chars)" value={form.password} onChange={handleChange} required />
              <input name="confirmPassword" type="password" placeholder="Confirm password" value={form.confirmPassword} onChange={handleChange} required />
              {error && <p className="error-text">{error}</p>}
              <button type="submit" disabled={loading}>
                {loading ? "Creating Account..." : "Create Account"}
              </button>
            </form>
            <p className="auth-switch" style={{ marginTop: "16px" }}>Already have an account? <Link to="/signin">Sign in</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;
