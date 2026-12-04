import "./Footer.css";
import footerLogo from "../assets/footer.svg";
import footerArrow from "../assets/footer-arrow.svg";

function Footer({ showBanner = true, onNavigate, onLeaderLogin }) {
  const handleNav = (e, page) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(page);
    }
  };

  const handleLogin = (e) => {
    if (onLeaderLogin) {
      e.preventDefault();
      onLeaderLogin();
    }
  };

  return (
    <footer className="footer">
      {showBanner && (
        <div className="footer-top">
          <h1 className="footer-title">MCTRACK.</h1>

          <a href="#login" className="register-btn" onClick={handleLogin}>
            <span className="register-icon">
              <img src={footerArrow} alt="" width="18" height="18" />
            </span>
            Register Now
          </a>
        </div>
      )}

      <div className="footer-bottom">
        <div className="footer-brand">
          <img
            src={footerLogo}
            alt="Micro Club Logo"
            className="footer-logo"
          />

          <p>
            Track what micro club is building,
            one project at a time
          </p>
        </div>

        <div className="footer-column">
          <h4>Navigation</h4>

          <a href="#home" onClick={(e) => handleNav(e, "home")}>
            About
          </a>
          <a href="#projects" onClick={(e) => handleNav(e, "projects")}>
            Projects
          </a>
          <a href="#login" onClick={handleLogin}>
            Leader Login
          </a>
        </div>

        <div className="footer-column">
          <h4>Community</h4>

          <a href="https://microclub.net" target="_blank" rel="noreferrer">
            Official website
          </a>
          <a href="https://discord.com" target="_blank" rel="noreferrer">
            Micro Club Discord Server
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
