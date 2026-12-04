import { API_BASE_URL, apiRequest } from './client';

export function getMcidMembers(params = {}) {
  return apiRequest('/api/members', { params });
}

export function getGithubMembers(params = { period: 'month' }) {
  return apiRequest('/api/members/github', { params });
}

export function getCurrentUser() {
  return apiRequest('/api/auth/me');
}

export function getMyRoles() {
  return apiRequest('/api/roles/me');
}

export function getRepos() {
  return apiRequest('/api/repos');
}

export function getMcidLoginUrl() {
  return `${API_BASE_URL}/api/auth/login`;
}

export function logout() {
  return apiRequest('/api/auth/logout', { method: 'POST' });
}
