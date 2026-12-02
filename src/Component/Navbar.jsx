
import "./Navbar.css";

function Navbar({ user }) {
  return (
    <nav className="navbar">

      <div className="navbar-user">
        <div className="user-icon">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
          </svg>
        </div>

        <span>{user?.name || "Username"}</span>
      </div>

      <div className="navbar-links">
        <a href="#home">Home</a>
        <a href="#projects">Projects</a>
      </div>

      {user ? (
        <button className="login-btn">
          Profile
        </button>
      ) : (
        <button className="login-btn">
          Log in
        </button>
      )}

    </nav>
  );
}

export default Navbar;
