import { useEffect, useState } from 'react';
import { getGithubMembers } from '../api/mcid';
import './McidMembers.css';

const VISIBLE_MEMBERS = 8;

function memberName(member) {
  return member.displayName || member.username || member.handle || 'Unknown member';
}

function memberScore(member) {
  const board = member.leaderboard;
  if (!board) return null;
  const score = board.score ?? board.total ?? board.points ?? board.contributions;
  return typeof score === 'number' ? score : null;
}

export default function McidMembers() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    getGithubMembers()
      .then((data) => {
        if (!cancelled) {
          setMembers(data.members || []);
          setLoading(false);
        }
      })
      .catch((requestError) => {
        if (!cancelled) {
          setError(requestError.message);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="mcid-members" aria-label="Members from MCID">
      <div className="mcid-members-heading">
        <h2>Members from MCID</h2>
        {!loading && !error && (
          <span>{members.length} GitHub identities</span>
        )}
      </div>

      {loading && <p className="mcid-members-state">Loading members from MCID...</p>}
      {error && (
        <p className="mcid-members-state">
          Could not load MCID members: {error}
        </p>
      )}

      {!loading && !error && members.length === 0 && (
        <p className="mcid-members-state">No GitHub identities found in MCID.</p>
      )}

      {!loading && !error && members.length > 0 && (
        <ul className="mcid-members-list">
          {members.slice(0, VISIBLE_MEMBERS).map((member) => {
            const score = memberScore(member);
            return (
              <li className="mcid-member" key={member.discordId || member.handle}>
                <span className="mcid-member-avatar">
                  {memberName(member).slice(0, 1).toUpperCase()}
                </span>
                <span className="mcid-member-info">
                  <strong>{memberName(member)}</strong>
                  <span>@{member.handle}</span>
                </span>
                {score !== null && (
                  <span className="mcid-member-score">{score} pts</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
