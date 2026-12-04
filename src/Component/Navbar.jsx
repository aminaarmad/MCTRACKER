import "./Navbar.css";
import navbarLogo from "../assets/navbar-m-logo.svg";
import userIcon from "../assets/user-icon.svg";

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
        <span className="navbar-logo-box">
          <img src={navbarLogo} alt="MicroClub" className="navbar-logo" />
        </span>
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
            <img src={userIcon} alt="" className="user-icon-img" />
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
