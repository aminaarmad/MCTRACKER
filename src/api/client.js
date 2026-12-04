export const API_BASE_URL = (
  import.meta.env.VITE_API_URL ?? ''
).replace(/\/+$/, '');

export async function apiRequest(path, options = {}) {
  const { params, ...init } = options;
  const base = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const url = new URL(base, window.location.origin);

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
