import { Link, useNavigate } from "react-router-dom";

function Header() {
  const navigate = useNavigate();
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("currentUser");
    navigate("/signin");
  };

  return (
    <header className="header">
      <h2 className="logo">AI Interview App</h2>

      <nav className="nav-links">
        <Link className="signin" to="/">
          Home
        </Link>

        {isLoggedIn ? (
          <>
            <Link className="signin" to="/interview">
              Interview
            </Link>
            <button className="logout-btn" type="button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link className="signin" to="/signin">
              Sign In
            </Link>
            <Link className="signup" to="/signup">
              Sign Up
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}

export default Header;
