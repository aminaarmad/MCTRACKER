import "./Navbar.css";
import footerLogo from "../assets/footer.svg";

function Navbar({
  user = null,
  variant = "dark",
  activePage = "home",
  onNavigate,
  onLoginClick,
  onLogoutClick,
}) {
  const handleNav = (e, page) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(page);
    }
  };

  return (
    <nav className={`navbar navbar--${variant}`}>
      <a
        href="#home"
        className="navbar-brand"
        onClick={(e) => handleNav(e, "home")}
        aria-label="MCTRACK Home"
      >
        <img src={footerLogo} alt="MicroClub" className="navbar-logo" />
      </a>

      <div className="navbar-links">
        <a
          href="#home"
          className={activePage === "home" ? "active" : ""}
          onClick={(e) => handleNav(e, "home")}
        >
          Home
        </a>
        <a
          href="#projects"
          className={activePage === "projects" ? "active" : ""}
          onClick={(e) => handleNav(e, "projects")}
        >
          Projects
        </a>
      </div>

      {user ? (
        <button
          type="button"
          className="navbar-user-pill"
          onClick={onLogoutClick}
          title="Click to log out"
        >
          <span className="user-icon">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
            </svg>
          </span>
          <span>{user.name || "Username"}</span>
        </button>
      ) : (
        <button
          type="button"
          className="login-btn"
          onClick={onLoginClick}
        >
          Log in
        </button>
      )}
    </nav>
  );
}

export default Navbar;
