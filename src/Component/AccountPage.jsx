import { useEffect, useState } from 'react';
import { getMyRoles, getRepos } from '../api/mcid';
import './AccountPage.css';

const STATUS_LABELS = {
  active: 'Active',
  in_development: 'In development',
  maintained: 'Maintained',
  done: 'Done',
  inactive: 'Inactive',
  paused: 'Paused',
  archived: 'Archived',
};

function roleColor(color) {
  if (!color) return '#1a5a9a';
  return `#${color.toString(16).padStart(6, '0')}`;
}

export default function AccountPage({ user }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;

    Promise.all([getMyRoles(), getRepos()])
      .then(([roleData, repoData]) => {
        if (!cancelled) {
          setData({
            discordId: roleData.discordId,
            roles: roleData.roles || [],
            permissions: roleData.permissions || [],
            repos: repoData.items || [],
          });
        }
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user) {
    return (
      <section className="account-page">
        <h1>My account</h1>
        <p>
          Sign in with Discord to see your club roles and the projects you are part of.{' '}
          <a href="/src/Component/Login/login.html">Log in</a>
        </p>
      </section>
    );
  }

  const discordId = data?.discordId || user.discordId;
  const myRepos = (data?.repos || []).filter(
    (repo) =>
      repo.leadDiscordId === discordId ||
      (repo.members || []).some((member) => member.discordId === discordId)
  );

  return (
    <section className="account-page">
      <div className="account-identity">
        <div className="account-avatar">
          {user.member?.avatar && discordId ? (
            <img
              src={`https://cdn.discordapp.com/avatars/${discordId}/${user.member.avatar}.png?size=80`}
              alt=""
            />
          ) : (
            user.name.slice(0, 1).toUpperCase()
          )}
        </div>
        <div>
          <h1>{user.name}</h1>
          <p>Discord ID {discordId || 'unknown'}</p>
        </div>
      </div>

      {error && <p className="account-error">Could not load account data: {error}</p>}

      {!data && !error && <p className="account-muted">Loading roles and projects...</p>}

      {data && (
        <div className="account-columns">
          <div className="account-panel">
            <h2>Roles</h2>
            {data.roles.length === 0 ? (
              <p className="account-muted">No roles returned by MCID.</p>
            ) : (
              <ul className="account-roles">
                {data.roles.map((role) => (
                  <li key={role.id}>
                    <span
                      className="account-role-dot"
                      style={{ backgroundColor: roleColor(role.color) }}
                    />
                    {role.name}
                  </li>
                ))}
              </ul>
            )}

            <h2>Permissions</h2>
            {data.permissions.length === 0 ? (
              <p className="account-muted">No extra permissions.</p>
            ) : (
              <ul className="account-permissions">
                {data.permissions.map((permission) => (
                  <li key={permission}>{permission}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="account-panel">
            <h2>My projects</h2>
            {myRepos.length === 0 ? (
              <p className="account-muted">No tracked projects are linked to this Discord account.</p>
            ) : (
              <ul className="account-projects">
                {myRepos.map((repo) => {
                  const membership = (repo.members || []).find(
                    (member) => member.discordId === discordId
                  );
                  const role = repo.leadDiscordId === discordId ? 'Lead' : membership?.role || 'Member';
                  return (
                    <li key={repo.id}>
                      <strong>{repo.fullName || repo.name}</strong>
                      <span>
                        {STATUS_LABELS[repo.status] || repo.status} · {role}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
