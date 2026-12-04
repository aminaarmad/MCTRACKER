import { useEffect, useState } from 'react';
import { getRepoContributors } from '../api/repos';
import './ExploreProjectModal.css';

const STATUS_COLORS = {
  Done: '#80ff00',
  'In Progress': '#0ba1ff',
  Planning: '#7a8a9a',
  Blocked: '#ff4d4f',
};

function getInitials(name = '') {
  return (
    name
      .replace(/[^a-zA-Z0-9]/g, ' ')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'MC'
  );
}

function formatDate(value) {
  if (!value) return 'TBD';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}

export default function ExploreProjectModal({ project, isOpen = true, onClose }) {
  const [teamOpenForId, setTeamOpenForId] = useState(null);
  const teamOpen = Boolean(project?.id && teamOpenForId === project.id);
  const [members, setMembers] = useState(Array.isArray(project?.members) ? project.members : []);

  useEffect(() => {
    setMembers(Array.isArray(project?.members) ? project.members : []);
  }, [project]);

  useEffect(() => {
    if (!isOpen || !project) return undefined;
    const fullName = project?._repo?.full_name || project?._repo?.fullName;
    if (!fullName) return undefined;
    if (Array.isArray(project.members) && project.members.length > 0) return undefined;
    let cancelled = false;
    getRepoContributors(fullName).then((list) => {
      if (!cancelled && Array.isArray(list) && list.length > 0) setMembers(list);
    });
    return () => { cancelled = true; };
  }, [isOpen, project]);

  useEffect(() => {
    if (!project || !isOpen) return undefined;
    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [project, isOpen, onClose]);

  if (!project || !isOpen) return null;

  const progress = Math.min(100, Math.max(0, Number(project.progress) || 0));
  const status = project.status || 'Planning';
  const statusColor = STATUS_COLORS[status] || '#7a8a9a';
  const participantsCount = members.length || (project.participantsCount ?? 0);
  const achievements = Array.isArray(project.achievements) ? project.achievements : [];
  const achievedCount = achievements.filter((item) => item.done).length;
  const links = project.links || {};
  const leadName = project.lead?.username || 'microclub';
  const leadRole = project.lead?.role || project.departmentLabel || project.department || 'Lead';

  return (
    <div
      className="explore-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="explore-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div className="explore-modal">
        <div className="explore-modal-top">
          <span className="explore-dept-pill">
            Department : {project.departmentLabel || project.department || 'Development'}
          </span>

          <div className="explore-top-right">
            <span className="explore-status" style={{ color: statusColor }}>
              <span className="explore-status-dot" style={{ backgroundColor: statusColor }} />
              {status}
            </span>
            <button
              type="button"
              className="explore-modal-close"
              aria-label="Close project details"
              onClick={() => onClose?.()}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M1 1L13 13M13 1L1 13" stroke="#001F3E" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>

        <h2 id="explore-modal-title" className="explore-modal-title">
          {project.title}
        </h2>

        <p className="explore-modal-lead">
          <span className="explore-lead-avatar">{getInitials(leadName)}</span>
          <span className="explore-lead-muted">Led by</span>
          <strong className="explore-lead-name">{leadName}</strong>
          <span className="explore-lead-muted">. {leadRole}</span>
        </p>

        <div className="explore-cards-row">
          <div className="explore-progress-card">
            <span className="explore-card-label">Progress</span>
            <div className="explore-progress-pct">{progress}%</div>

            <div className="explore-progress-track">
              <div className="explore-progress-fill" style={{ width: `${progress}%` }}>
                <span className="explore-progress-knob" />
              </div>
            </div>
            <div className="explore-progress-scale">
              <span>0</span>
              <span>{progress}/100</span>
            </div>

            <div className="explore-progress-divider" />

            <div className="explore-dates-row">
              <div className="explore-date">
                <span className="explore-date-label">Start</span>
                <span className="explore-date-value">{formatDate(project.startDate)}</span>
              </div>
              <div className="explore-date explore-date-right">
                <span className="explore-date-label">Deadline</span>
                <span className="explore-date-value">{formatDate(project.deadline)}</span>
              </div>
            </div>
          </div>

          <div className="explore-about-card">
            <span className="explore-about-title">About</span>
            <p className="explore-about-text">
              {project.description || 'No description provided yet.'}
            </p>
          </div>
        </div>

        <div className="explore-team-block">
          <h3 className="explore-block-title">
            Team <span className="explore-team-dot">.</span> <span className="explore-team-count">+{participantsCount} Students</span>
          </h3>

          <button
            type="button"
            className="explore-team-trigger"
            aria-expanded={teamOpen}
            onClick={() => setTeamOpenForId((prev) => (prev === project.id ? null : project.id))}
          >
            <span className="explore-team-avatars">
              {members.slice(0, 6).map((member, index) => (
                <span key={member.username || index} className="explore-team-avatar-chip" title={member.username}>
                  {member.avatar ? <img src={member.avatar} alt={member.username || ''} /> : getInitials(member.username)}
                </span>
              ))}
              {members.length === 0 && <span className="explore-team-avatar-chip">MC</span>}
            </span>
            <span className={`explore-team-chevron ${teamOpen ? 'open' : ''}`} aria-hidden="true">
              <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
                <path d="M1 1L5 5L9 1" stroke="#586C81" strokeWidth="1.2" />
              </svg>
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
                          {member.avatar ? <img src={member.avatar} alt={member.username || ''} /> : getInitials(member.username)}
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

        <div className="explore-achievements">
          <div className="explore-achievements-header">
            <h3 className="explore-block-title">Achievements</h3>
            <span className="explore-achievements-count">
              {achievedCount}/{achievements.length} achieved
            </span>
          </div>

          {achievements.length > 0 ? (
            <ul className="explore-achievements-list">
              {achievements.map((item) => (
                <li key={item.id || item.text} className={`explore-achievement-item ${item.done ? 'done' : ''}`}>
                  <span className={`explore-achievement-check ${item.done ? 'is-done' : ''}`} aria-hidden="true">
                    {item.done ? (
                      <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                        <path d="M1 4L3.5 6.5L9 1" stroke="#6B7C90" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : null}
                  </span>
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="explore-empty-note">No achievements yet.</p>
          )}
        </div>

        {(links.github || links.figma || links.website) && (
          <div className="explore-links-row">
            {links.github && (
              <a href={links.github} target="_blank" rel="noreferrer" className="explore-link-pill">
                GitHub <span aria-hidden="true">↗</span>
              </a>
            )}
            {links.figma && (
              <a href={links.figma} target="_blank" rel="noreferrer" className="explore-link-pill">
                Figma <span aria-hidden="true">↗</span>
              </a>
            )}
            {links.website && (
              <a href={links.website} target="_blank" rel="noreferrer" className="explore-link-pill">
                Website <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
