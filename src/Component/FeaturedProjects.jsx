import "./FeaturedProjects.css";

const DEFAULT_FEATURED = [
  {
    id: "ideathon",
    title: "IDEATHON",
    department: "DEV",
    departmentLabel: "Development",
    description:
      "Annual innovation sprint where teams pitch, prototype, and validate bold tech ideas in 48 hours.",
    progress: 78,
    status: "In Progress",
  },
  {
    id: "mcid",
    title: "MCID",
    department: "Design",
    departmentLabel: "Design",
    description:
      "MicroClub's visual identity and design system unifying club platforms, events, and communications.",
    progress: 100,
    status: "Done",
  },
  {
    id: "microhack",
    title: "MICROHACK",
    department: "OPS",
    departmentLabel: "Operations",
    description:
      "Flagship hackathon bringing together developers, designers, and mentors to build real-world solutions.",
    progress: 64,
    status: "In Progress",
  },
];

function FeaturedProjects({ projects = [], onExplore }) {
  const items =
    projects && projects.length > 0 ? projects.slice(0, 3) : DEFAULT_FEATURED;

  return (
    <section className="featured-projects" id="featured-projects">
      <div className="featured-header">
        <span className="featured-eyebrow">FEATURED PROJECTS</span>
        <h2>What the club is shipping right now</h2>
      </div>

      <div className="featured-grid">
        {items.map((project, idx) => {
          const progress =
            typeof project.progress === "number" ? project.progress : 0;
          return (
            <article className="featured-card" key={project.id || idx}>
              <div className="featured-card-top">
                <span className="featured-badge">
                  {project.departmentLabel || project.department || "Club"}
                </span>
                <span className="featured-status">
                  {project.status || "In Progress"}
                </span>
              </div>

              <h3 className="featured-card-title">{project.title}</h3>
              <p className="featured-card-desc">{project.description}</p>

              <div className="featured-progress">
                <div className="featured-progress-row">
                  <span>Progress</span>
                  <span>{progress}%</span>
                </div>
                <div className="featured-progress-track">
                  <div
                    className="featured-progress-fill"
                    style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                className="featured-explore-btn"
                onClick={() => onExplore?.(project)}
              >
                Explore ↗
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default FeaturedProjects;
