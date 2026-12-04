

import "./Navbar.css";
import footerLogo from "../assets/footer.svg";

function Navbar({ user, onLogin }) {
  return (
    <nav className="navbar">

      {/* Left side */}
      <div className="navbar-brand">
        {user ? (
          <div className="navbar-user">
            <img
              src={user.photo}
              alt={user.name}
              className="user-photo"
            />
            <span>{user.name}</span>
          </div>
        ) : (
          <img
            src={footerLogo}
            alt="Micro Club"
            className="navbar-logo"
          />
        )}
      </div>

      {/* Center */}
      <div className="navbar-links">
        <a href="#home">Home</a>
        <a href="#projects">Projects</a>
        {user && <a href="#account">My account</a>}
      </div>

      {/* Right side */}
      {!user && (
        <button
          className="login-btn"
          onClick={onLogin || (() => { window.location.hash = "#login"; })}
        >
          Log in
        </button>
      )}

    </nav>
  );
}

export default Navbar;
