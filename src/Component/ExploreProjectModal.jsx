import { useEffect, useState } from 'react';
import './ExploreProjectModal.css';

const STATUS_CLASS = {
  Done: 'status-done',
  'In Progress': 'status-progress',
  Planning: 'status-planning',
  Blocked: 'status-blocked',
};

function getInitials(name = '') {
  return name
    .replace(/[^a-zA-Z0-9]/g, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'MC';
}

export default function ExploreProjectModal({ project, isOpen = true, onClose }) {
  const [teamOpenForId, setTeamOpenForId] = useState(null);
  const teamOpen = Boolean(project?.id && teamOpenForId === project.id);

  useEffect(() => {
    if (!project || !isOpen) return undefined;
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [project, isOpen, onClose]);

  if (!project || !isOpen) return null;

  const progress = Math.min(100, Math.max(0, Number(project.progress) || 0));
  const status = project.status || 'Planning';
  const statusClass = STATUS_CLASS[status] || 'status-planning';
  const members = Array.isArray(project.members) ? project.members : [];
  const participantsCount = project.participantsCount ?? members.length;
  const achievements = Array.isArray(project.achievements) ? project.achievements : [];
  const achievedCount = achievements.filter((item) => item.done).length;
  const links = project.links || {};

  return (
    <div
      className="explore-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="explore-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
    >
      <div className="explore-modal">
        <button
          type="button"
          className="explore-modal-close"
          aria-label="Close project details"
          onClick={() => onClose?.()}
        >
          ×
        </button>

        <div className="explore-modal-badges">
          <span className="explore-dept-pill">
            {project.departmentLabel || project.department}
          </span>
          <span className={`project-status-badge ${statusClass}`}>
            <span className="project-status-dot" />
            {status}
          </span>
        </div>

        <h2 id="explore-modal-title" className="explore-modal-title">
          {project.title}
        </h2>
        <p className="explore-modal-lead">
          Led by <strong>@{project.lead?.username || 'microclub'}</strong>
        </p>

        <div className="explore-progress-card">
          <div className="explore-progress-top">
            <span className="explore-section-label">Progress</span>
            <span className="explore-progress-pct">{progress}%</span>
          </div>
          <div className="explore-progress-track">
            <div className="explore-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="explore-dates-row">
            <span>Start: {project.startDate || 'TBD'}</span>
            <span>Deadline: {project.deadline || 'TBD'}</span>
          </div>
        </div>

        <div className="explore-about-card">
          <span className="explore-section-label">About</span>
          <p className="explore-about-text">{project.description}</p>
        </div>

        <div className="explore-team-wrap">
          <button
            type="button"
            className="explore-team-trigger"
            aria-expanded={teamOpen}
            onClick={() =>
              setTeamOpenForId((prev) => (prev === project.id ? null : project.id))
            }
          >
            <span>
              Team · <strong>+{participantsCount} Students</strong>
            </span>
            <span className={`explore-team-chevron ${teamOpen ? 'open' : ''}`} aria-hidden="true">
              ▾
            </span>
          </button>

          {teamOpen && (
            <div className="explore-team-popover">
              {members.length === 0 ? (
                <p className="explore-team-empty">No members listed yet.</p>
              ) : (
                <ul className="explore-team-list">
                  {members.map((member, index) => {
                    const hasRole = Boolean(member.role && member.role.trim());
                    return (
                      <li key={member.username || index} className="explore-team-item">
                        <span className="explore-team-avatar">
                          {getInitials(member.username)}
                        </span>
                        <span className="explore-team-username">@{member.username}</span>
                        <span className={`explore-team-role ${hasRole ? 'has-role' : 'no-role'}`}>
                          {hasRole ? `(${member.role})` : 'No role yet'}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        {achievements.length > 0 && (
          <div className="explore-achievements">
            <div className="explore-achievements-header">
              <span className="explore-section-label">Achievements</span>
              <span className="explore-achievements-count">
                {achievedCount}/{achievements.length} achieved
              </span>
            </div>
            <ul className="explore-achievements-list">
              {achievements.map((item) => (
                <li
                  key={item.id || item.text}
                  className={`explore-achievement-item ${item.done ? 'done' : ''}`}
                >
                  <span className="explore-achievement-check" aria-hidden="true">
                    {item.done ? '✓' : '○'}
                  </span>
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {(links.github || links.figma || links.website) && (
          <div className="explore-links-row">
            {links.github && (
              <a
                href={links.github}
                target="_blank"
                rel="noreferrer"
                className="explore-link-pill"
              >
                GitHub ↗
              </a>
            )}
            {links.figma && (
              <a
                href={links.figma}
                target="_blank"
                rel="noreferrer"
                className="explore-link-pill"
              >
                Figma ↗
              </a>
            )}
            {links.website && (
              <a
                href={links.website}
                target="_blank"
                rel="noreferrer"
                className="explore-link-pill"
              >
                Website ↗
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
