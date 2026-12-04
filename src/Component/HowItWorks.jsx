
import "./HowItWorks.css";
import pinOuter from "../assets/pin-outer.svg";
import pinInner from "../assets/pin-inner.svg";

function HowItWorks({ onStartTracking }) {
  const handleStart = (e) => {
    if (onStartTracking) {
      e.preventDefault();
      onStartTracking();
    }
  };

  return (
    <section className="how-it-works">

      {/* Left Side */}
      <div className="how-content">

        <h1>
          Own your
          <br />
          <span>department's</span> <em>progress.</em>
        </h1>

        <p>
          Add your projects, post updates,
          <br/>
          and let the whole club see what your
          department is building
        </p>

        <a href="#projects" className="how-btn" onClick={handleStart}>
          Start tracking your projects ↗
        </a>

      </div>

      {/* Right Side */}
      <div className="how-card">
        <div className="card-dot" aria-hidden="true">
          <img src={pinOuter} alt="" className="card-pin-outer" />
          <img src={pinInner} alt="" className="card-pin-inner" />
        </div>

        <h2>How MCTRACKER works</h2>

        <p>
          Department leaders add their projects and fill in
          the details: what the project is about, who is on
          the team, and what the milestones are. As the work
          moves forward, they post updates and change the
          progress, so what you see is always current. Anyone
          can browse the projects, check their status and see
          who is building them, without creating an account.
        </p>

      </div>

    </section>
  );
}

export default HowItWorks;
