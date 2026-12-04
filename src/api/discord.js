const CLIENT_ID = import.meta.env.VITE_DISCORD_CLIENT_ID;
const REDIRECT_URI =
  import.meta.env.VITE_DISCORD_REDIRECT_URI || `${window.location.origin}/`;

const AUTHORIZE_URL = 'https://discord.com/oauth2/authorize';
const TOKEN_URL = 'https://discord.com/api/oauth2/token';
const USER_URL = 'https://discord.com/api/users/@me';
const STATE_KEY = 'discord_oauth_state';
const VERIFIER_KEY = 'discord_oauth_verifier';

function randomHex(bytes) {
  const values = new Uint8Array(bytes);
  crypto.getRandomValues(values);
  return Array.from(values, (value) => value.toString(16).padStart(2, '0')).join('');
}

async function pkceChallenge(verifier) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export function isDiscordLoginConfigured() {
  return Boolean(CLIENT_ID);
}

export async function startDiscordLogin() {
  if (!CLIENT_ID) {
    throw new Error('Discord login needs VITE_DISCORD_CLIENT_ID in a .env file');
  }

  const state = randomHex(16);
  const verifier = randomHex(32);
  sessionStorage.setItem(STATE_KEY, state);
  sessionStorage.setItem(VERIFIER_KEY, verifier);

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    scope: 'identify',
    state,
    code_challenge: await pkceChallenge(verifier),
    code_challenge_method: 'S256',
  });

  window.location.assign(`${AUTHORIZE_URL}?${params}`);
}

export async function completeDiscordLogin() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  if (!code) return null;

  const cleanUrl = new URL(window.location.href);
  cleanUrl.search = '';
  window.history.replaceState({}, '', cleanUrl);

  const state = params.get('state');
  const storedState = sessionStorage.getItem(STATE_KEY);
  const verifier = sessionStorage.getItem(VERIFIER_KEY);
  sessionStorage.removeItem(STATE_KEY);
  sessionStorage.removeItem(VERIFIER_KEY);

  if (!state || state !== storedState) {
    throw new Error('Discord login state did not match');
  }
  if (params.get('iss') && params.get('iss') !== 'https://discord.com') {
    throw new Error('Unexpected Discord login issuer');
  }
  if (!verifier || !CLIENT_ID) {
    throw new Error('Discord login could not be completed');
  }

  const tokenResponse = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      grant_type: 'authorization_code',
      code,
      redirect_uri: REDIRECT_URI,
      code_verifier: verifier,
    }),
  });
  if (!tokenResponse.ok) {
    throw new Error('Discord rejected the login code');
  }

  const { access_token: accessToken } = await tokenResponse.json();
  const userResponse = await fetch(USER_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!userResponse.ok) {
    throw new Error('Could not read your Discord profile');
  }

  return userResponse.json();
}
