import { apiRequest } from './client';

export function getRepos() {
  return apiRequest('/api/repos');
}

function statusLabel(status) {
  const map = {
    active: 'In Progress',
    in_development: 'In Progress',
    maintained: 'Done',
    done: 'Done',
    inactive: 'Planning',
    paused: 'Blocked',
    archived: 'Done',
  };
  return map[status] || 'Planning';
}

export function repoToProject(repo) {
  const members = (repo.members || []).map((m) => ({
    username: m.discordId,
    role: m.role || '',
    discordId: m.discordId,
  }));
  return {
    id: String(repo.id),
    title: repo.name === 'mc-track' ? 'MC Track' : repo.name === 'ideathon' ? 'IDEATHON' : (repo.name || repo.fullName),
    description: repo.description || '',
    department: 'DEV',
    departmentLabel: 'Dev',
    progress: repo.status === 'done' || repo.status === 'maintained' ? 100 : repo.status === 'in_development' ? 40 : 10,
    status: statusLabel(repo.status),
    startDate: '',
    deadline: '',
    lead: { username: repo.leadDiscordId || 'unknown', role: 'Lead' },
    participantsCount: members.length,
    members,
    achievements: [],
    links: { github: repo.fullName ? `https://github.com/${repo.fullName}` : '', figma: '', website: '' },
    featured: true,
    createdAt: repo.createdAt || new Date().toISOString(),
    _repo: repo,
  };
}
