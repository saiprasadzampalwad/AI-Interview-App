import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("currentUser");
    navigate("/signin");
  };

  const active = (path) =>
    location.pathname === path ? { borderBottom: "2px solid var(--brand)", color: "var(--brand)", fontWeight: 800 } : {};

  return (
    <header className="header">
      <Link className="logo" to="/">⚡ AI Interview App</Link>
      <nav className="nav-links">
        <Link className="signin" to="/" style={active("/")}>Home</Link>
        {isLoggedIn ? (
          <>
            <Link className="signin" to="/interview" style={active("/interview")}>Practice</Link>
            <Link className="signin" to="/history" style={active("/history")}>History</Link>
            <Link className="signin" to="/dashboard" style={active("/dashboard")}>Dashboard</Link>
            <Link className="signin" to="/question-bank" style={active("/question-bank")}>Q&amp;Bank</Link>
            <span style={{ fontSize: "0.85rem", color: "var(--muted)", padding: "0 4px" }}>
              👋 {currentUser?.username || "Candidate"}
            </span>
            <button className="theme-toggle-btn" type="button" onClick={toggleTheme} title="Toggle Dark/Light Mode">
              {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
            </button>
            <button className="logout-btn" type="button" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <button className="theme-toggle-btn" type="button" onClick={toggleTheme} title="Toggle Dark/Light Mode">
              {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
            </button>
            <Link className="signin" to="/signin">Sign In</Link>
            <Link className="signup" to="/signup">Sign Up</Link>
          </>
        )}
      </nav>
    </header>
  );
}

export default Header;
