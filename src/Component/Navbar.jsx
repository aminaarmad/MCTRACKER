import "./Navbar.css";
import mLogo from "../assets/navbar-m-logo.svg";

function Navbar({
  user,
  variant = "dark",
  activePage,
  onNavigate,
  onLoginClick,
  onLogoutClick,
}) {
  const isLight = variant === "light";

  const go = (page) => (e) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(page);
    }
  };

  return (
    <nav className={`navbar ${isLight ? "navbar-light" : "navbar-dark"}`}>
      <div className="navbar-brand">
        <a href="#home" className="navbar-app-icon" onClick={go("home")} aria-label="Go to home">
          <img src={mLogo} alt="MC Tracker" className="navbar-app-icon-img" />
        </a>
      </div>

      {/* Center */}
      <div className="navbar-links">
        <a
          href="#home"
          className={activePage === "home" ? "active" : ""}
          onClick={go("home")}
        >
          Home
        </a>
        <a
          href="#projects"
          className={activePage === "projects" ? "active" : ""}
          onClick={go("projects")}
        >
          Projects
        </a>
      </div>

      <div className="navbar-right">
        {user ? (
          <a href="#account" className="navbar-user" onClick={go("account")}>
            <span className="navbar-user-avatar">
              {user.photo ? (
                <img src={user.photo} alt={user.name || "Account"} className="navbar-user-photo" />
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M20 21a8 8 0 0 0-16 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.8" />
                </svg>
              )}
            </span>
            <span className="navbar-user-name">My account</span>
          </a>
        ) : (
          <button
            className="login-btn"
            onClick={onLoginClick || (() => { window.location.href = "/src/Component/Login/login.html"; })}
            type="button"
          >
            Log in
          </button>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
