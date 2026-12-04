import { useState } from 'react';
import { DiscordLoginButton } from 'react-social-login-buttons';
import { isDiscordLoginConfigured, startDiscordLogin } from '../api/discord';
import './DiscordLogin.css';

const buttonStyle = {
  background: 'transparent',
  border: '1px solid #3f3f46',
  borderRadius: 10,
  boxShadow: 'none',
  color: '#f4f4f5',
  fontSize: 15,
  fontWeight: 600,
  margin: 0,
  width: '100%',
};

const buttonActiveStyle = {
  background: '#27272a',
  borderColor: '#52525b',
};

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
    <div className="discord-login-shell">
      <div className="discord-login-card">
        <h1>Welcome back</h1>
        <p>Sign in to your account</p>

        <div className="discord-login-buttons">
          <DiscordLoginButton
            onClick={handleClick}
            disabled={!configured}
            align="center"
            size="52px"
            iconSize="22px"
            style={buttonStyle}
            activeStyle={buttonActiveStyle}
          >
            Continue with Discord
          </DiscordLoginButton>
        </div>

        {!configured && (
          <p className="discord-login-note">
            Add <code>VITE_DISCORD_CLIENT_ID</code> to <code>.env</code> to enable login.
          </p>
        )}
        {(error || localError) && (
          <p className="discord-login-error">{error || localError}</p>
        )}
      </div>
    </div>
  );
}
