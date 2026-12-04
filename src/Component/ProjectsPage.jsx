import { useMemo, useState } from 'react';
import ExploreProjectModal from './ExploreProjectModal';
import ProjectCard from './ProjectCard';
import './ProjectsPage.css';

const DEPARTMENTS = [
  'All',
  'DEV',
  'Design',
  'MultiMedia',
  'OPS',
  'relex',
  'marketing',
  'RH',
  'Lacom',
];
const STATUSES = ['All Statuses', 'Done', 'In Progress', 'Planning', 'Blocked'];
const PAGE_SIZE = 9;

export default function ProjectsPage({
  projects = [],
  isLeader: controlledLeader,
  onToggleLeader,
  onAddProject,
  onEditProject,
  onDeleteProject,
}) {
  const [internalLeader, setInternalLeader] = useState(false);
  const isLeader = controlledLeader !== undefined ? controlledLeader : internalLeader;

  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All Statuses');
  const [sortBy, setSortBy] = useState('Most Recent');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [activeProject, setActiveProject] = useState(null);

  const handleToggleLeader = (nextLeader) => {
    if (onToggleLeader) {
      onToggleLeader(nextLeader);
    } else {
      setInternalLeader(nextLeader);
    }
  };

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = projects.filter((project) => {
      if (selectedDepartment !== 'All' && project.department !== selectedDepartment) {
        return false;
      }
      if (selectedStatus !== 'All Statuses' && project.status !== selectedStatus) {
        return false;
      }
      if (query) {
        const titleMatch = project.title?.toLowerCase().includes(query);
        const descMatch = project.description?.toLowerCase().includes(query);
        const deptMatch = (project.departmentLabel || project.department || '')
          .toLowerCase()
          .includes(query);
        if (!titleMatch && !descMatch && !deptMatch) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'Progress') {
        return (Number(b.progress) || 0) - (Number(a.progress) || 0);
      }
      if (sortBy === 'Title') {
        return (a.title || '').localeCompare(b.title || '');
      }
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
  }, [projects, selectedDepartment, selectedStatus, searchQuery, sortBy]);

  const visibleProjects = filteredProjects.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProjects.length;

  return (
    <section className="projects-page">
      <div className="projects-header">
        <div className="projects-header-text">
          <div className="projects-eyebrow">
            <span className="projects-eyebrow-dot" />
            <span>ALL PROJECTS</span>
          </div>
          <h1 className="projects-title">
            Everything the club is <em>building</em>
          </h1>
          <p className="projects-subtitle">
            Browse every project, filter by department and follow its progress.
          </p>
        </div>

        {isLeader && (
          <button
            type="button"
            className="projects-add-btn"
            onClick={() => onAddProject?.()}
          >
            + Add Project
          </button>
        )}
      </div>

      <div className="projects-controls">
        <div className="projects-filter-bar">
          <div className="projects-dept-pills" role="tablist" aria-label="Filter by department">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept}
                type="button"
                role="tab"
                aria-selected={selectedDepartment === dept}
                className={`projects-dept-pill ${selectedDepartment === dept ? 'active' : ''}`}
                onClick={() => {
                  setSelectedDepartment(dept);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                {dept}
              </button>
            ))}
          </div>

          <div className="projects-filters-row">
            <input
              type="search"
              className="projects-search-input"
              placeholder="Search Project ..."
              aria-label="Search projects"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
            />

            <select
              className="projects-select"
              aria-label="Filter by status"
              value={selectedStatus}
              onChange={(event) => {
                setSelectedStatus(event.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <select
              className="projects-select"
              aria-label="Sort projects"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="Most Recent">Most Recent</option>
              <option value="Progress">Progress</option>
              <option value="Title">Title</option>
            </select>
          </div>
        </div>
      </div>

      <div className="projects-meta-bar">
        <span className="projects-count-label">
          Showing {filteredProjects.length} {filteredProjects.length === 1 ? 'Project' : 'Projects'}
        </span>

        <div className="projects-preview-toggle">
          <span className="projects-preview-label">Preview as</span>
          <div className="projects-toggle-group" role="group" aria-label="Preview mode">
            <button
              type="button"
              className={`projects-toggle-btn ${!isLeader ? 'active' : ''}`}
              onClick={() => handleToggleLeader(false)}
            >
              Visitor
            </button>
            <button
              type="button"
              className={`projects-toggle-btn ${isLeader ? 'active' : ''}`}
              onClick={() => handleToggleLeader(true)}
            >
              Leader
            </button>
          </div>
        </div>
      </div>

      {visibleProjects.length === 0 ? (
        <div className="projects-empty">
          <p>No projects match your current filters.</p>
        </div>
      ) : (
        <div className="projects-grid">
          {visibleProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              isLeader={isLeader}
              onExplore={(item) => setActiveProject(item)}
              onEdit={(item) => onEditProject?.(item)}
              onDelete={(item) => onDeleteProject?.(item)}
            />
          ))}
        </div>
      )}

      {filteredProjects.length > 0 && (
        <div className="projects-footer">
          {hasMore && (
            <button
              type="button"
              className="projects-load-more-btn"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            >
              Load More ↓
            </button>
          )}
          <span className="projects-showing-of">
            Showing {visibleProjects.length} of {filteredProjects.length}
          </span>
        </div>
      )}

      <ExploreProjectModal
        project={activeProject}
        isOpen={Boolean(activeProject)}
        onClose={() => setActiveProject(null)}
      />
    </section>
  );
}
