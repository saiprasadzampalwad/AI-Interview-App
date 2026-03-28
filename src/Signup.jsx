import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const initialForm = {
  email: "",
  username: "",
  password: "",
  confirmPassword: "",
};

function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.email || !form.username || !form.password || !form.confirmPassword) {
      setError("Please fill in all signup fields.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Password and confirm password must match.");
      return;
    }

    const user = {
      email: form.email,
      username: form.username,
      password: form.password,
    };

    localStorage.setItem("user", JSON.stringify(user));
    setError("");
    navigate("/signin");
  };

  return (
    <div className="auth-container auth-theme signup-theme">
      <div className="auth-layout">
        <section className="auth-side">
          <div>
            <span className="eyebrow">New account</span>
            <h2>Set up a cleaner interview practice space.</h2>
            <p>
              Create your profile to start mock interviews with better structure,
              polished prompts, and focused feedback.
            </p>
          </div>

          <ul className="auth-points">
            <li>Store your basic profile locally</li>
            <li>Generate role-based interview sessions faster</li>
            <li>Move from question practice to feedback in one flow</li>
          </ul>
        </section>

        <div className="auth-panel">
          <div className="auth-card auth-card-wide">
            <p className="auth-kicker">Create your profile</p>
            <h2>Sign up for interview practice</h2>
            <p className="auth-copy">
              Save your account details so you can jump into mock interviews faster.
            </p>

            <form onSubmit={handleSubmit}>
              <input
                name="email"
                type="email"
                placeholder="Email address"
                value={form.email}
                onChange={handleChange}
              />
              <input
                name="username"
                placeholder="Username"
                value={form.username}
                onChange={handleChange}
              />
              <input
                name="password"
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
              />
              <input
                name="confirmPassword"
                type="password"
                placeholder="Confirm password"
                value={form.confirmPassword}
                onChange={handleChange}
              />

              {error ? <p className="error-text auth-error">{error}</p> : null}

              <button type="submit">Create account</button>
            </form>

            <p className="auth-switch">
              Already have an account? <Link to="/signin">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;
