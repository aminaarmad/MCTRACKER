export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:4000'
).replace(/\/+$/, '');

export async function apiRequest(path, options = {}) {
  const { params, ...init } = options;
  const url = new URL(`${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`);

  for (const [key, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  }

  const response = await fetch(url, {
    credentials: 'include',
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // Some endpoints return an empty body.
  }

  if (!response.ok) {
    const detail = payload?.error?.message || payload?.error || response.statusText;
    throw new Error(typeof detail === 'string' ? detail : `Request failed (${response.status})`);
  }

  return payload;
}
