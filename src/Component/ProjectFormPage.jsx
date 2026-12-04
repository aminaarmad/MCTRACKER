import { useMemo, useRef, useState } from "react";
import "./ProjectFormPage.css";

const DEPARTMENTS = [
  { value: "DEV", label: "Development" },
  { value: "Design", label: "Design" },
  { value: "MultiMedia", label: "MultiMedia" },
  { value: "OPS", label: "OPS" },
  { value: "relex", label: "relex" },
  { value: "marketing", label: "marketing" },
  { value: "RH", label: "RH" },
  { value: "Lacom", label: "Lacom" },
];

const STATUS_OPTIONS = [
  { value: "Done", className: "status-done" },
  { value: "In Progress", className: "status-in-progress" },
  { value: "Planning", className: "status-planning" },
  { value: "Blocked", className: "status-blocked" },
];

function normalizeAchievements(items) {
  if (!Array.isArray(items)) return [];
  return items.map((item, idx) => {
    if (typeof item === "string") {
      return { id: `ach-${idx}`, text: item, done: false };
    }
    return {
      id: item?.id ?? `ach-${idx}`,
      text: item?.text ?? item?.title ?? "",
      done: Boolean(item?.done),
    };
  });
}

function BuiltInPreviewCard({ project }) {
  return (
    <div className="builtin-preview-card">
      <div className="builtin-preview-top">
        <span className="builtin-preview-dept">
          {project.departmentLabel || project.department || "Department"}
        </span>
        <span className="builtin-preview-status">{project.status}</span>
      </div>

      <div className="builtin-preview-brand">
        {project.logo ? (
          <img
            src={project.logo}
            alt={project.title || "Project logo"}
            className="builtin-preview-logo"
          />
        ) : null}
        <h3 className="builtin-preview-title">
          {project.title || "Untitled Project"}
        </h3>
      </div>

      <p className="builtin-preview-desc">
        {project.description || "Project description will appear here."}
      </p>

      <div className="builtin-preview-progress-row">
        <span>Progress</span>
        <span>{project.progress}%</span>
      </div>
      <div className="builtin-preview-progress-bar">
        <div
          className="builtin-preview-progress-fill"
          style={{ width: `${project.progress}%` }}
        />
      </div>

      <div className="builtin-preview-meta">
        <span>
          {project.participantsCount}{" "}
          {project.participantsCount === 1 ? "student" : "students"}
        </span>
        <span>{project.deadline ? `Due ${project.deadline}` : "No deadline"}</span>
      </div>
    </div>
  );
}

export default function ProjectFormPage({
  mode = "add",
  initialProject = null,
  onBack,
  onCancel,
  onSubmit,
  renderPreviewCard,
}) {
  const isEdit = mode === "edit";
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState(initialProject?.title ?? "");
  const [department, setDepartment] = useState(initialProject?.department ?? "");
  const [description, setDescription] = useState(initialProject?.description ?? "");
  const [logo, setLogo] = useState(initialProject?.logo ?? "");
  const [logoName, setLogoName] = useState("");
  const [status, setStatus] = useState(initialProject?.status ?? "In Progress");
  const [progress, setProgress] = useState(
    typeof initialProject?.progress === "number" ? initialProject.progress : 0
  );
  const [startDate, setStartDate] = useState(initialProject?.startDate ?? "");
  const [deadline, setDeadline] = useState(initialProject?.deadline ?? "");
  const [memberInput, setMemberInput] = useState("");
  const [members, setMembers] = useState(
    Array.isArray(initialProject?.members) ? initialProject.members : []
  );
  const [achievements, setAchievements] = useState(() =>
    normalizeAchievements(initialProject?.achievements)
  );
  const [github, setGithub] = useState(initialProject?.links?.github ?? "");
  const [figma, setFigma] = useState(initialProject?.links?.figma ?? "");
  const [website, setWebsite] = useState(initialProject?.links?.website ?? "");

  const departmentLabel = useMemo(() => {
    const match = DEPARTMENTS.find((d) => d.value === department);
    return match ? match.label : initialProject?.departmentLabel ?? "";
  }, [department, initialProject?.departmentLabel]);

  const draftProject = useMemo(
    () => ({
      id: initialProject?.id ?? null,
      title,
      department,
      departmentLabel,
      description,
      logo,
      progress: Number(progress),
      status,
      startDate,
      deadline,
      lead: members[0] ?? initialProject?.lead ?? "",
      participantsCount: members.length,
      members,
      achievements,
      links: {
        github,
        figma,
        website,
      },
    }),
    [
      initialProject?.id,
      initialProject?.lead,
      title,
      department,
      departmentLabel,
      description,
      logo,
      progress,
      status,
      startDate,
      deadline,
      members,
      achievements,
      github,
      figma,
      website,
    ]
  );

  function handleLogoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogo(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleClearLogo() {
    setLogo("");
    setLogoName("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleAddMember() {
    const trimmed = memberInput.trim();
    if (!trimmed) return;
    if (!members.includes(trimmed)) {
      setMembers((prev) => [...prev, trimmed]);
    }
    setMemberInput("");
  }

  function handleMemberKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddMember();
    }
  }

  function handleRemoveMember(index) {
    setMembers((prev) => prev.filter((_, idx) => idx !== index));
  }

  function handleAddAchievement() {
    setAchievements((prev) => [
      ...prev,
      { id: `ach-${Date.now()}-${prev.length}`, text: "", done: false },
    ]);
  }

  function handleAchievementTextChange(index, text) {
    setAchievements((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, text } : item))
    );
  }

  function handleToggleAchievement(index) {
    setAchievements((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, done: !item.done } : item
      )
    );
  }

  function handleRemoveAchievement(index) {
    setAchievements((prev) => prev.filter((_, idx) => idx !== index));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit?.(draftProject);
  }

  return (
    <div className="project-form-page">
      <div className="project-form-container">
        <header className="project-form-header">
          <button
            type="button"
            className="back-link-btn"
            onClick={onBack}
          >
            ← Back to Projects
          </button>

          <div className="form-eyebrow">
            <span className="form-eyebrow-dot" aria-hidden="true" />
            <span>{isEdit ? "EDIT PROJECT" : "NEW PROJECT"}</span>
          </div>

          <h1 className="project-form-title">
            {isEdit ? (
              <>
                Edit <span className="project-form-title-accent">project</span>
              </>
            ) : (
              <>
                Add a <span className="project-form-title-accent">new project</span>
              </>
            )}
          </h1>
          <p className="project-form-subtitle">
            Fill in the details. Your team&apos;s progress will be visible to the whole club.
          </p>
        </header>

        <div className="project-form-layout">
          <form className="project-form-main" onSubmit={handleSubmit}>
            {/* 01 Basics */}
            <section className="form-section-card">
              <div className="form-section-header">
                <span className="form-section-number">01</span>
                <div className="form-section-heading-group">
                  <h2 className="form-section-title">Basics</h2>
                  <p className="form-section-subtitle">
                    Give your project a name and a clear starting point.
                  </p>
                </div>
              </div>

              <div className="form-field">
                <div className="form-label-row">
                  <label className="form-label" htmlFor="project-title">
                    Project Title
                  </label>
                  <span className="form-char-counter">{title.length}/60</span>
                </div>
                <input
                  id="project-title"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Campus Event Tracker"
                  maxLength={60}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="project-department">
                  Department
                </label>
                <select
                  id="project-department"
                  className="form-select"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  required
                >
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept.value} value={dept.value}>
                      {dept.label}
                    </option>
                  ))}
                </select>
                {!isEdit && (
                  <span className="form-helper-red">
                    You can only add projects to your own department
                  </span>
                )}
              </div>

              <div className="form-field">
                <div className="form-label-row">
                  <label className="form-label" htmlFor="project-description">
                    Description
                  </label>
                  <span className="form-char-counter">
                    {description.length}/150
                  </span>
                </div>
                <textarea
                  id="project-description"
                  className="form-textarea"
                  placeholder="Briefly describe what your team is building..."
                  maxLength={150}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <span className="form-label">
                  Logo <span className="form-section-optional">(optional)</span>
                </span>
                <div className="logo-picker-row">
                  {logo && (
                    <img
                      src={logo}
                      alt="Selected project logo"
                      className="logo-preview-thumb"
                    />
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="logo-file-input"
                    onChange={handleLogoChange}
                  />
                  <button
                    type="button"
                    className="logo-choose-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Choose picture
                  </button>
                  {logoName && (
                    <span className="form-helper-muted">{logoName}</span>
                  )}
                  {logo && (
                    <button
                      type="button"
                      className="logo-clear-btn"
                      onClick={handleClearLogo}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* 02 Status and timeline */}
            <section className="form-section-card">
              <div className="form-section-header">
                <span className="form-section-number">02</span>
                <div className="form-section-heading-group">
                  <h2 className="form-section-title">Status and timeline</h2>
                  <p className="form-section-subtitle">
                    Set the current stage and a starting progress point.
                  </p>
                </div>
              </div>

              <div className="form-field">
                <span className="form-label">Status</span>
                <div className="status-pills-row">
                  {STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`status-pill-btn ${opt.className} ${
                        status === opt.value ? "active" : ""
                      }`}
                      onClick={() => setStatus(opt.value)}
                    >
                      <span className="status-pill-dot" aria-hidden="true" />
                      {opt.value}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-field">
                <div className="progress-slider-header">
                  <label className="form-label" htmlFor="project-progress">
                    Starting Progress
                  </label>
                  <span className="progress-value-badge">{progress}%</span>
                </div>
                <input
                  id="project-progress"
                  type="range"
                  min={0}
                  max={100}
                  value={progress}
                  onChange={(e) => setProgress(Number(e.target.value))}
                  className="progress-range-input"
                  style={{ "--progress": `${progress}%` }}
                />
                <span className="form-helper-muted">
                  You can update this later
                </span>
              </div>

              <div className="form-dates-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="project-start-date">
                    Start Date{" "}
                    <span className="form-section-optional">(optional)</span>
                  </label>
                  <input
                    id="project-start-date"
                    type="date"
                    className="form-input"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="project-deadline">
                    Deadline{" "}
                    <span className="form-section-optional">(optional)</span>
                  </label>
                  <input
                    id="project-deadline"
                    type="date"
                    className="form-input"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                  />
                </div>
              </div>
            </section>

            {/* 03 The Team */}
            <section className="form-section-card">
              <div className="form-section-header">
                <span className="form-section-number">03</span>
                <div className="form-section-heading-group">
                  <h2 className="form-section-title">The Team</h2>
                  <p className="form-section-subtitle">
                    See who&apos;s bringing this project to life
                  </p>
                </div>
              </div>

              <div className="form-field">
                <div className="form-label-row">
                  <label className="form-label" htmlFor="project-member-input">
                    Team Members
                  </label>
                  <span className="form-char-counter">
                    {members.length}{" "}
                    {members.length === 1 ? "student" : "students"}
                  </span>
                </div>
                <div className="team-input-row">
                  <input
                    id="project-member-input"
                    type="text"
                    className="form-input"
                    placeholder="Add member name..."
                    value={memberInput}
                    onChange={(e) => setMemberInput(e.target.value)}
                    onKeyDown={handleMemberKeyDown}
                  />
                  <button
                    type="button"
                    className="team-add-btn"
                    onClick={handleAddMember}
                  >
                    + add
                  </button>
                </div>

                {members.length > 0 && (
                  <div className="team-members-list">
                    {members.map((member, index) => (
                      <span key={`${member}-${index}`} className="team-member-pill">
                        {member}
                        <button
                          type="button"
                          className="pill-remove-btn"
                          aria-label={`Remove ${member}`}
                          onClick={() => handleRemoveMember(index)}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* 04 Achievements */}
            <section className="form-section-card">
              <div className="form-section-header">
                <span className="form-section-number">04</span>
                <div className="form-section-heading-group">
                  <h2 className="form-section-title">Achievements</h2>
                  <p className="form-section-subtitle">
                    Turn the big goal into small, trackable wins.
                  </p>
                </div>
              </div>

              {achievements.length > 0 && (
                <div className="achievements-list">
                  {achievements.map((ach, index) => (
                    <div key={ach.id} className="achievement-row">
                      <button
                        type="button"
                        className={`achievement-toggle-btn ${
                          ach.done ? "done" : ""
                        }`}
                        aria-label={
                          ach.done ? "Mark as pending" : "Mark as done"
                        }
                        onClick={() => handleToggleAchievement(index)}
                      >
                        {ach.done ? "✓" : ""}
                      </button>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Completed initial wireframe"
                        value={ach.text}
                        onChange={(e) =>
                          handleAchievementTextChange(index, e.target.value)
                        }
                      />
                      <button
                        type="button"
                        className="achievement-remove-btn"
                        aria-label="Remove achievement"
                        onClick={() => handleRemoveAchievement(index)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                className="add-achievement-btn"
                onClick={handleAddAchievement}
              >
                + add achievement
              </button>
            </section>

            {/* 05 Links (optional) */}
            <section className="form-section-card">
              <div className="form-section-header">
                <span className="form-section-number">05</span>
                <div className="form-section-heading-group">
                  <h2 className="form-section-title">
                    Links <span className="form-section-optional">(optional)</span>
                  </h2>
                  <p className="form-section-subtitle">
                    Share the place where the project lives
                  </p>
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="project-github">
                  GitHub
                </label>
                <input
                  id="project-github"
                  type="url"
                  className="form-input"
                  placeholder="https://github.com/..."
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="project-figma">
                  Figma
                </label>
                <input
                  id="project-figma"
                  type="url"
                  className="form-input"
                  placeholder="https://figma.com/..."
                  value={figma}
                  onChange={(e) => setFigma(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="project-website">
                  Website
                </label>
                <input
                  id="project-website"
                  type="url"
                  className="form-input"
                  placeholder="https://..."
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>
            </section>

            {/* Bottom actions */}
            <div className="form-actions-bar">
              <button
                type="button"
                className="form-cancel-btn"
                onClick={onCancel}
              >
                Cancel
              </button>
              <button type="submit" className="form-submit-btn">
                {isEdit ? "Save Changes" : "Create Project"}
              </button>
            </div>
          </form>

          {/* Sticky Live Preview */}
          <aside className="project-form-sidebar">
            <div className="preview-panel">
              <div className="preview-panel-eyebrow">what visitors will see</div>
              <div className="preview-panel-label">Live Preview</div>
              {renderPreviewCard ? (
                renderPreviewCard(draftProject)
              ) : (
                <BuiltInPreviewCard project={draftProject} />
              )}
              <p className="preview-panel-footnote">
                Your project card updates as you fill in the details.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
