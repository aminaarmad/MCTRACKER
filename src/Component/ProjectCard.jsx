import { useEffect, useRef, useState } from 'react';
import './ProjectCard.css';

const STATUS_CLASS = {
  Done: 'status-done',
  'In Progress': 'status-progress',
  Planning: 'status-planning',
  Blocked: 'status-blocked',
};

const DEPT_ICON_CLASS = {
  DEV: 'dept-dev',
  Design: 'dept-design',
  MultiMedia: 'dept-multimedia',
  OPS: 'dept-ops',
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

function DepartmentIcon({ department }) {
  if (department === 'Design') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19l7-7 3 3-7 7-3-3z" />
        <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
        <path d="M2 2l7.586 7.586" />
        <circle cx="11" cy="11" r="2" />
      </svg>
    );
  }
  if (department === 'MultiMedia') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polygon points="23 7 16 12 23 17 23 7" />
        <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
      </svg>
    );
  }
  if (department === 'OPS') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}

export default function ProjectCard({
  project,
  isLeader = false,
  isPreview = false,
  onExplore,
  onEdit,
  onDelete,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const progress = Math.min(100, Math.max(0, Number(project.progress) || 0));
  const status = project.status || 'Planning';
  const statusClass = STATUS_CLASS[status] || 'status-planning';
  const deptClass = DEPT_ICON_CLASS[project.department] || 'dept-dev';
  const members = Array.isArray(project.members) ? project.members : [];
  const visibleMembers = members.slice(0, 3);
  const participantsCount = project.participantsCount ?? members.length;

  return (
    <article className={`project-card ${isPreview ? 'project-card-preview' : ''}`}>
      <div className="project-card-top">
        <div className={`project-card-icon ${deptClass}`}>
          {project.logo ? (
            <img
              src={project.logo}
              alt={`${project.title || 'Project'} logo`}
              className="project-card-logo-img"
            />
          ) : (
            <DepartmentIcon department={project.department} />
          )}
        </div>

        {isLeader && !isPreview && (
          <div className="project-card-menu-wrap" ref={menuRef}>
            <button
              type="button"
              className="project-card-dots"
              aria-label={`Actions for ${project.title}`}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span />
              <span />
              <span />
            </button>
            {menuOpen && (
              <div className="project-card-dropdown" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="project-card-dropdown-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit?.(project);
                  }}
                >
                  Edit Project
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="project-card-dropdown-item danger"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete?.(project);
                  }}
                >
                  Delete Project
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="project-card-header">
        <h3 className="project-card-title">{project.title || 'Untitled Project'}</h3>
        <p className="project-card-dept">
          Department : <span>{project.departmentLabel || project.department || 'Dev'}</span>
        </p>
      </div>

      <div className="project-card-progress">
        <div className="project-progress-track">
          <div className="project-progress-fill" style={{ width: `${progress}%` }}>
            <span className="project-progress-knob" />
          </div>
        </div>
        <div className="project-progress-labels">
          <span>0</span>
          <span>{progress}/100</span>
        </div>
      </div>

      <div className="project-card-meta">
        <div className="project-card-participants">
          <span className="project-meta-label">Participants</span>
          <div className="project-avatar-stack">
            {visibleMembers.map((member, index) => (
              <span
                key={member.username || index}
                className="project-avatar-chip"
                title={member.username}
              >
                {member.avatar ? (
                  <img src={member.avatar} alt={member.username || ''} />
                ) : (
                  getInitials(member.username)
                )}
              </span>
            ))}
            <span className="project-avatar-count">+{participantsCount}</span>
          </div>
        </div>

        <div className="project-card-status-wrap">
          <span className={`project-status-badge ${statusClass}`}>
            <span className="project-status-dot" />
            {status}
          </span>
        </div>
      </div>

      <button
        type="button"
        className="project-card-explore-btn"
        onClick={() => onExplore?.(project)}
        disabled={isPreview}
      >
        Explore Project <span aria-hidden="true">↗</span>
      </button>
    </article>
  );
}
