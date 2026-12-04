import "./Hero.css";
import Navbar from "./Navbar";

function Hero({ user, onNavigate, onLoginClick, onLogoutClick }) {
  return (
    <section className="hero" id="home">
      <Navbar
        user={user}
        variant="dark"
        activePage="home"
        onNavigate={onNavigate}
        onLoginClick={onLoginClick}
        onLogoutClick={onLogoutClick}
      />

      <div className="hero-content">
        <div className="hero-title">
          <h1>
            Track what the
            <br />
            club is
            <br />
            building
          </h1>
        </div>

        <div className="hero-description">
          <p>
            See what every team is building,
            <br />
            how far they've come,
            <br />
            and who is behind it
          </p>

          <div className="hero-buttons">
            <a
              href="/projects"
              className="btn-primary"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate("projects");
                }
              }}
            >
              View Projects ↗
            </a>

            <a
              href="/src/Component/Login/login.html"
              className="btn-secondary"
              onClick={(e) => {
                if (onLoginClick) {
                  e.preventDefault();
                  onLoginClick();
                }
              }}
            >
              Leader login ↗
            </a>
          </div>
        </div>
      </div>

      <div className="hero-footer">
        <span>+ Department </span>
        <span>+ Projects </span>
        <span>+ Progress</span>
      </div>
    </section>
  );
}

export default Hero;
