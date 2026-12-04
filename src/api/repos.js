const ORG = import.meta.env.VITE_GITHUB_ORG || 'MicroClub-USTHB';
const GH = 'https://api.github.com';
const TOKEN = import.meta.env.VITE_GITHUB_TOKEN || '';

let cached = null;

async function loadCache() {
  if (cached) return cached;
  try {
    const res = await fetch('/data.json', { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`cache ${res.status}`);
    cached = await res.json();
    return cached;
  } catch {
    cached = null;
    return null;
  }
}

async function gh(path) {
  const headers = { Accept: 'application/vnd.github+json' };
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;
  const res = await fetch(`${GH}${path}`, { headers });
  if (!res.ok) throw new Error(`GitHub API ${res.status} for ${path}`);
  return res.json();
}

function isInactive(repo) {
  const last = new Date(repo.pushed_at || repo.updated_at || 0).getTime();
  const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  return !last || last < monthAgo;
}

function statusForRepo(repo) {
  if (repo.status === 'Blocked' || repo.status === 'In Progress' || repo.status === 'Done') return repo.status;
  if (isInactive(repo)) return 'Blocked';
  if (repo.archived) return 'Done';
  return 'In Progress';
}

function progressForRepo(repo) {
  const status = statusForRepo(repo);
  if (status === 'Blocked') return 0;
  if (status === 'Done') return 100;
  const last = new Date(repo.pushed_at || repo.updated_at || 0).getTime();
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return last > weekAgo ? 60 : 30;
}

function mapContributor(user) {
  return {
    username: user.login || user.username || 'unknown',
    name: user.login || user.username || 'unknown',
    avatar: user.avatar_url || user.avatar || '',
    url: user.html_url || user.url || '',
    role: user.role || 'Contributor',
  };
}

export async function getRepoContributors(fullName) {
  if (!fullName) return [];
  // try cache first
  const data = await loadCache();
  if (data?.repos) {
    const repo = data.repos.find((r) => r.full_name === fullName || r.name === fullName);
    if (repo && Array.isArray(repo.members) && repo.members.length > 0) return repo.members.map(mapContributor);
  }
  try {
    const users = await gh(`/repos/${fullName}/contributors?per_page=10&anon=false`);
    if (!Array.isArray(users)) return [];
    return users.filter((u) => u.type !== 'Bot').map(mapContributor);
  } catch {
    return [];
  }
}

async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let index = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const current = index++;
      results[current] = await fn(items[current], current);
    }
  });
  await Promise.all(workers);
  return results;
}

export function repoToProject(repo) {
  const members = Array.isArray(repo.members) ? repo.members.map(mapContributor) : [];
  const fullName = repo.full_name || repo.fullName || repo.name || '';
  const status = statusForRepo(repo);
  return {
    id: String(repo.id ?? fullName),
    title: repo.name || fullName,
    description: repo.description || '',
    department: 'DEV',
    departmentLabel: 'Dev',
    progress: progressForRepo(repo),
    status,
    startDate: '',
    deadline: '',
    lead: { username: repo.owner?.login || ORG, role: 'Lead' },
    participantsCount: members.length,
    members,
    achievements: [],
    links: {
      github: repo.html_url || (fullName ? `https://github.com/${fullName}` : ''),
      figma: '',
      website: repo.homepage || '',
    },
    featured: true,
    createdAt: repo.created_at || new Date().toISOString(),
    updatedAt: repo.pushed_at || repo.updated_at || '',
    _repo: repo,
  };
}

export async function getRepos() {
  const data = await loadCache();
  if (data?.repos?.length) {
    return { items: data.repos, org: data.org || ORG, source: 'cache' };
  }

  const repos = await gh(`/orgs/${ORG}/repos?per_page=100&sort=updated&type=all`);
  const list = Array.isArray(repos) ? repos : [];
  const items = await mapWithConcurrency(list, 6, async (repo, index) => {
    const members = index < 12 ? await getRepoContributors(repo.full_name) : [];
    return { ...repo, members };
  });
  return { items, org: ORG, source: 'github' };
}

export async function getOrgMembers() {
  const data = await loadCache();
  if (data?.orgMembers?.length) {
    return { items: data.orgMembers, org: data.org || ORG };
  }
  const members = await gh(`/orgs/${ORG}/members?per_page=100`);
  return { items: Array.isArray(members) ? members : [], org: ORG };
}
