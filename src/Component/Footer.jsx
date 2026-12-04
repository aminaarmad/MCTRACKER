
import "./Footer.css";
import footerLogo from "../assets/footer.svg";

function Footer() {
  return (
    <footer className="footer">

      <div className="footer-top">

        <h1 className="footer-title">
          MCTRACKER.
        </h1>

        <a href="/src/Component/Login/login.html" className="register-btn">
          <span className="register-icon">↗</span>
          Register Now
        </a>

      </div>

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

          <a href="#about">About</a>
          <a href="#projects">Projects</a>
          <a href="#account">My account</a>
          <a href="/src/Component/Login/login.html">Leader Login</a>

        </div>

        <div className="footer-column">

          <h4>Community</h4>

          <a href="#">Official website</a>
          <a href="#">Micro Club Discord Server</a>

        </div>

      </div>

    </footer>
  );
}

export default Footer;