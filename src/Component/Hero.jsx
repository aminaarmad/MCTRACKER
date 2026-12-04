import "./Hero.css";
import Navbar from "./Navbar";

function Hero({
  user = null,
  onNavigate,
  onLeaderLogin,
  onLoginClick,
  onLogoutClick,
  children,
}) {
  const handleViewProjects = (e) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate("projects");
    }
  };

  const handleLeaderLogin = (e) => {
    const cb = onLeaderLogin || onLoginClick;
    if (cb) {
      e.preventDefault();
      cb();
    }
  };

  return (
    <section className="hero" id="home">
      {children || (
        <Navbar
          user={user}
          variant="dark"
          activePage="home"
          onNavigate={onNavigate}
          onLoginClick={onLoginClick || onLeaderLogin}
          onLogoutClick={onLogoutClick}
        />
      )}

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
            how far they&apos;ve come,
            <br />
            and who is behind it
          </p>

          <div className="hero-buttons">
            <a
              href="#projects"
              className="btn-primary"
              onClick={handleViewProjects}
            >
              View Projects ↗
            </a>

            <a
              href="#login"
              className="btn-secondary"
              onClick={handleLeaderLogin}
            >
              Leader login ↗
            </a>
          </div>
        </div>
      </div>

      <div className="hero-footer">
        <span>+ Department</span>
        <span>+ Projects</span>
        <span>+ Progress</span>
      </div>
    </section>
  );
}

export default Hero;
