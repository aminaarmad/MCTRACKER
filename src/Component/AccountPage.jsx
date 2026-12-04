import { useEffect, useState } from 'react';
import { getMyRoles } from '../api/mcid';
import { getOrgMembers, getRepos, repoToProject } from '../api/repos';
import './AccountPage.css';

function roleColor(color) {
  if (!color) return '#1a5a9a';
  return `#${color.toString(16).padStart(6, '0')}`;
}

export default function AccountPage({ user }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [membersData, repoData] = await Promise.all([getOrgMembers(), getRepos()]);
        let roles = [];
        let permissions = [];
        let discordId = user?.discordId || null;

        if (user) {
          try {
            const roleData = await getMyRoles();
            roles = roleData.roles || [];
            permissions = roleData.permissions || [];
            discordId = roleData.discordId || discordId;
          } catch {
            // MCID may be unavailable; keep GitHub data.
          }
        }

        if (!cancelled) {
          setData({
            discordId,
            roles,
            permissions,
            members: membersData.items || [],
            org: membersData.org || repoData.org || '',
            repos: (repoData.items || []).map(repoToProject),
          });
        }
      } catch (requestError) {
        if (!cancelled) setError(requestError.message);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const orgLabel = data?.org || 'Micro Club';

  return (
    <section className="account-page">
      <div className="account-identity">
        <div className="account-avatar">
          {user?.member?.avatar && (data?.discordId || user?.discordId) ? (
            <img
              src={`https://cdn.discordapp.com/avatars/${data?.discordId || user.discordId}/${user.member.avatar}.png?size=80`}
              alt=""
            />
          ) : (
            (user?.name || orgLabel).slice(0, 1).toUpperCase()
          )}
        </div>
        <div>
          <h1>{user?.name || `${orgLabel} members`}</h1>
          <p>
            {user
              ? `Discord ID ${data?.discordId || user.discordId || 'unknown'}`
              : `Public members from the ${orgLabel} GitHub organization.`}
          </p>
        </div>
      </div>

      {error && <p className="account-error">Could not load data: {error}</p>}
      {!data && !error && <p className="account-muted">Loading members and projects...</p>}

      {data && (
        <div className="account-columns">
          <div className="account-panel">
            <h2>{user ? 'Roles' : 'Members'}</h2>
            {user ? (
              data.roles.length === 0 ? (
                <p className="account-muted">No roles returned by MCID.</p>
              ) : (
                <ul className="account-roles">
                  {data.roles.map((role) => (
                    <li key={role.id}>
                      <span className="account-role-dot" style={{ backgroundColor: roleColor(role.color) }} />
                      {role.name}
                    </li>
                  ))}
                </ul>
              )
            ) : data.members.length === 0 ? (
              <p className="account-muted">No public members found.</p>
            ) : (
              <ul className="account-roles">
                {data.members.map((member) => (
                  <li key={member.id || member.login}>
                    {member.avatar_url ? (
                      <img
                        src={member.avatar_url}
                        alt=""
                        style={{ width: 22, height: 22, borderRadius: '50%', marginRight: 8, verticalAlign: 'middle' }}
                      />
                    ) : (
                      <span className="account-role-dot" style={{ backgroundColor: '#1a5a9a' }} />
                    )}
                    <a href={member.html_url} target="_blank" rel="noreferrer">
                      {member.login}
                    </a>
                  </li>
                ))}
              </ul>
            )}

            {user && (
              <>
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
              </>
            )}
          </div>

          <div className="account-panel">
            <h2>{user ? 'My projects' : 'Organization projects'}</h2>
            {data.repos.length === 0 ? (
              <p className="account-muted">No projects found.</p>
            ) : (
              <ul className="account-projects">
                {(user
                  ? data.repos.filter((repo) => {
                      const r = repo._repo || {};
                      const discordId = data.discordId;
                      return r.leadDiscordId === discordId || (r.members || []).some((m) => m.discordId === discordId);
                    })
                  : data.repos
                ).map((repo) => (
                  <li key={repo.id}>
                    <strong>{repo.title}</strong>
                    <span>{repo.status}{repo.updatedAt ? ` · updated ${new Date(repo.updatedAt).toLocaleDateString()}` : ''}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
