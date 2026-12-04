import "./FeaturedProjects.css";
import ideathonLogo from "../assets/ideathon-logo.png";
import mcidLogo from "../assets/mcid-logo.png";
import microhackLogo from "../assets/microhack-logo.png";
import exploreArrow from "../assets/explore-arrow.svg";

const DEFAULT_FEATURED = [
  {
    id: "ideathon",
    title: "IDEATHON",
    department: "OPS",
    departmentLabel: "OPS",
    logo: ideathonLogo,
    progress: 50,
    status: "In Progress",
    participantsCount: 8,
  },
  {
    id: "mcid",
    title: "MCID",
    department: "DEV",
    departmentLabel: "development",
    logo: mcidLogo,
    progress: 70,
    status: "In Progress",
    participantsCount: 8,
  },
  {
    id: "microhack",
    title: "MICROHACK",
    department: "DEV",
    departmentLabel: "development",
    logo: microhackLogo,
    progress: 75,
    status: "In Progress",
    participantsCount: 8,
  },
];

const LOGO_BY_TITLE = {
  IDEATHON: ideathonLogo,
  MCID: mcidLogo,
  MICROHACK: microhackLogo,
};

function getInitials(name = "") {
  return (
    name
      .replace(/[^a-zA-Z0-9]/g, " ")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "MC"
  );
}

function FeaturedProjects({ projects = [], onExplore }) {
  const items =
    projects && projects.length > 0 ? projects.slice(0, 3) : DEFAULT_FEATURED;

  return (
    <section className="featured-projects" id="featured-projects">
      <div className="featured-header">
        <h2>Featured Projects</h2>
        <div className="featured-subtitle">
          <p>
            See what&apos;s <em>being built</em> right now
          </p>
          <p>The most active projects across all departments.</p>
        </div>
      </div>

      <div className="featured-grid">
        {items.map((project, idx) => {
          const progress =
            typeof project.progress === "number" ? project.progress : 50;
          const clamped = Math.min(100, Math.max(0, progress));
          const logoSrc =
            project.logo ||
            LOGO_BY_TITLE[(project.title || "").toUpperCase()] ||
            project._repo?.owner?.avatar_url ||
            "";
          const deptText =
            project.departmentLabel || project.department || "development";
          const members = Array.isArray(project.members) ? project.members : [];
          const extraCount = project.participantsCount ?? members.length ?? 0;
          const visibleMembers = members.slice(0, 5);

          return (
            <article className="featured-card" key={project.id || idx}>
              <div className="featured-card-head">
                <div className="featured-logo-box">
                  {logoSrc ? (
                    <img
                      src={logoSrc}
                      alt={`${project.title} logo`}
                      className="featured-logo-img"
                    />
                  ) : (
                    <span className="featured-logo-fallback">
                      {getInitials(project.title)}
                    </span>
                  )}
                </div>
                <div className="featured-title-group">
                  <h3 className="featured-card-title">{project.title}</h3>
                  <p className="featured-card-dept">
                    Department : {deptText}
                  </p>
                </div>
              </div>

              <div className="featured-progress">
                <div className="featured-progress-track">
                  <div
                    className="featured-progress-fill"
                    style={{ width: `${clamped}%` }}
                  />
                  <span
                    className="featured-progress-knob"
                    style={{ left: `${clamped}%` }}
                  >
                    {clamped}
                  </span>
                </div>
                <div className="featured-progress-labels">
                  <span>0</span>
                  <span>{clamped}/100</span>
                </div>
              </div>

              <div className="featured-divider" />

              <div className="featured-meta">
                <div className="featured-participants">
                  <span className="featured-meta-label">Participants :</span>
                  <div className="featured-avatars">
                    {visibleMembers.length > 0 ? (
                      visibleMembers.map((member, i) => (
                        <span
                          key={member.username || i}
                          className="featured-avatar featured-avatar--photo"
                          title={member.username}
                        >
                          {member.avatar ? (
                            <img src={member.avatar} alt={member.username || ""} />
                          ) : (
                            <span className="featured-avatar-initial">
                              {getInitials(member.username)}
                            </span>
                          )}
                        </span>
                      ))
                    ) : (
                      <>
                        <span className="featured-avatar featured-avatar--light" />
                        <span className="featured-avatar featured-avatar--dark" />
                        <span className="featured-avatar featured-avatar--gray" />
                      </>
                    )}
                    <span className="featured-avatar-count">+{extraCount}</span>
                  </div>
                </div>

                <span className="featured-status">
                  <span className="featured-status-dot" />
                  {project.status || "In Progress"}
                </span>
              </div>

              <button
                type="button"
                className="featured-explore-btn"
                onClick={() => onExplore?.(project)}
              >
                <span>Explore</span>
                <img
                  src={exploreArrow}
                  alt=""
                  className="featured-explore-arrow"
                />
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default FeaturedProjects;
