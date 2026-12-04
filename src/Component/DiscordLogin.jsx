import { useState } from 'react';
import { isDiscordLoginConfigured, startDiscordLogin } from '../api/discord';
import './DiscordLogin.css';

const DISCORD_ICON =
  'M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5005-5.1772-.8432-8.9024-3.5382-11.6673a.031.031 0 00-.0135-.0118zM8.02 15.3307c-.8951 0-.9639-.7123-.9639-1.3399 0-.6277.0873-1.3463.9639-1.3463.8765 0 .9649.7278.9649 1.3463 0 .6276-.0698 1.3399-.9649 1.3399zm7.9804 0c-.8952 0-.964-.7123-.964-1.3399 0-.6277.0874-1.3463.964-1.3463.8764 0 .9649.7278.9649 1.3463 0 .6276-.0697 1.3399-.9649 1.3399z';

export default function DiscordLogin({ error }) {
  const [localError, setLocalError] = useState(null);
  const configured = isDiscordLoginConfigured();

  const handleClick = async () => {
    try {
      await startDiscordLogin();
    } catch (requestError) {
      setLocalError(requestError.message);
    }
  };

  return (
    <div className="discord-login-card">
      <svg className="discord-login-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d={DISCORD_ICON} />
      </svg>
      <h1>Sign in with Discord</h1>
      <p>Use your club Discord account to access leader tools and track projects.</p>

      <button
        type="button"
        className="discord-login-button"
        onClick={handleClick}
        disabled={!configured}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={DISCORD_ICON} />
        </svg>
        Login with Discord
      </button>

      {!configured && (
        <p className="discord-login-note">
          Add <code>VITE_DISCORD_CLIENT_ID</code> to <code>.env</code> to enable login.
        </p>
      )}
      {(error || localError) && (
        <p className="discord-login-error">{error || localError}</p>
      )}
    </div>
  );
}
