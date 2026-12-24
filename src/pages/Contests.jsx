import React, { useState, useEffect } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { Calendar, Clock, ExternalLink, AlertCircle, Radio } from 'lucide-react';
import { PageShell } from '../components/DesignUI';

const Contests = () => {
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterDiv, setFilterDiv] = useState('All');

  useEffect(() => {
    fetchContests();
  }, []);

  const fetchContests = async () => {
    try {
      setLoading(true);
      let allContests = [];

      try {
        const cfResponse = await fetch('https://codeforces.com/api/contest.list?gym=false');
        const cfData = await cfResponse.json();

        if (cfData.status === 'OK') {
          const now = Math.floor(Date.now() / 1000);
          const cfContests = cfData.result
            .filter(contest => contest.startTimeSeconds > now)
            .map(contest => ({
              ...contest,
              platform: 'Codeforces',
              platformUrl: `https://codeforces.com/contests/${contest.id}`
            }));

          allContests.push(...cfContests);
        }
      } catch (err) {
        console.error('Error fetching Codeforces:', err);
      }

      const sortedContests = allContests
        .sort((a, b) => a.startTimeSeconds - b.startTimeSeconds)
        .slice(0, 15);

      setContests(sortedContests);
      setError(null);
    } catch (err) {
      console.error('Error fetching contests:', err);
      setError('Failed to fetch contests. Please try again later.');
      setContests([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  const getContestTypeColor = (contestName) => {
    if (contestName.includes('Div. 1')) return '#fb7185';
    if (contestName.includes('Div. 2')) return '#22d3ee';
    if (contestName.includes('Div. 3')) return '#34d399';
    if (contestName.includes('Div. 4')) return '#fbbf24';
    return '#818cf8';
  };

  const getRelativeTime = (startSeconds) => {
    const diff = Math.max(0, startSeconds - Math.floor(Date.now() / 1000));
    const days = Math.floor(diff / 86400);
    const hours = Math.floor((diff % 86400) / 3600);
    if (days > 0) return `in ${days}d ${hours}h`;
    const mins = Math.floor((diff % 3600) / 60);
    return hours > 0 ? `in ${hours}h ${mins}m` : `in ${mins}m`;
  };

  const divFilters = ['All', 'Div. 1', 'Div. 2', 'Div. 3', 'Div. 4'];
  const visibleContests = filterDiv === 'All'
    ? contests
    : contests.filter((c) => c.name.includes(filterDiv));

  return (
    <PageShell accent="rose">
      <div className="container animate-fade-in cf-contests-page">
        <div className="editorial-hero">
          <span className="eyebrow"><Radio size={14} /> <span className="live-dot" /> Live Schedule</span>
          <h1>
            Upcoming <span className="font-serif-accent text-gradient">CF Contest</span>
          </h1>
          <p>
            Stay updated with upcoming Codeforces contests. Click on any contest to register and participate.
          </p>
        </div>

        {!loading && !error && contests.length > 0 && (
          <div className="cf-filter-bar">
            {divFilters.map((div) => (
              <button
                key={div}
                type="button"
                onClick={() => setFilterDiv(div)}
                className={`cf-filter-pill ${filterDiv === div ? 'is-active' : ''}`}
              >
                {div}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="cf-loading">
            <div className="cf-spinner" />
            <p>Loading upcoming CF contests...</p>
          </div>
        ) : error ? (
          <div className="cf-error glass-panel">
            <AlertCircle size={24} style={{ color: '#fb7185', flexShrink: 0 }} />
            <div>
              <strong>Unable to Load Contests</strong>
              <p>{error}</p>
            </div>
          </div>
        ) : visibleContests.length === 0 ? (
          <div className="cf-empty glass-panel">
            <p>No upcoming CF contests found at the moment.</p>
          </div>
        ) : (
          <div className="cf-ticket-list">
            {visibleContests.map((contest, idx) => {
              const accent = getContestTypeColor(contest.name);
              const d = new Date(contest.startTimeSeconds * 1000);
              return (
                <motion.a
                  key={contest.id}
                  href={contest.platformUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-panel cf-ticket"
                  style={{ '--div-color': accent }}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  whileHover={{ x: 5 }}
                >
                  <div className="cf-date-stamp">
                    <span className="cf-date-month">{d.toLocaleString('en-US', { month: 'short' })}</span>
                    <span className="cf-date-day">{String(d.getDate()).padStart(2, '0')}</span>
                  </div>

                  <div className="cf-ticket-body">
                    <div className="cf-ticket-top">
                      <h3>{contest.name}</h3>
                      <span className="cf-countdown-chip">{getRelativeTime(contest.startTimeSeconds)}</span>
                    </div>
                    <div className="cf-ticket-meta">
                      <span><Calendar size={14} /> {formatDate(contest.startTimeSeconds)}</span>
                      <span><Clock size={14} /> {formatTime(contest.startTimeSeconds)}</span>
                      <span><strong>Duration:</strong> {formatDuration(contest.durationSeconds)}</span>
                    </div>
                  </div>

                  <div className="cf-ticket-side">
                    <span className="cf-platform-tag">Codeforces</span>
                    <ExternalLink size={18} style={{ color: accent }} />
                  </div>
                </motion.a>
              );
            })}
          </div>
        )}

        <div className="cf-tip-bar">
          💡 Tip: Register early to avoid any issues. Make sure to check the contest rules and division eligibility before participating!
        </div>
      </div>

      <style>{`
        .cf-contests-page { padding-top: 3.5rem; padding-bottom: 6rem; }
        .cf-filter-bar {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.5rem;
          margin-bottom: 2rem;
        }
        .cf-filter-pill {
          padding: 0.48rem 1.05rem;
          border-radius: 999px;
          border: 1px solid var(--glass-border-strong);
          background: var(--surface-card);
          color: var(--text-secondary);
          font-family: var(--font-mono);
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .cf-filter-pill:hover { color: var(--text-primary); border-color: rgba(var(--accent-rgb), 0.5); }
        .cf-filter-pill.is-active {
          background: var(--accent-gradient);
          color: #ffffff;
          border-color: transparent;
          box-shadow: 0 8px 20px -8px rgba(var(--accent-rgb), 0.7);
        }
        .cf-loading { text-align: center; padding: 4rem 1rem; color: var(--text-secondary); font-family: var(--font-mono); }
        .cf-spinner {
          display: inline-block;
          width: 42px;
          height: 42px;
          border: 3px solid var(--glass-border);
          border-top-color: var(--accent-primary);
          border-radius: 50%;
          animation: spin 0.9s linear infinite;
          margin-bottom: 1rem;
        }
        .cf-error, .cf-empty {
          max-width: 780px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          gap: 1rem;
          color: var(--text-secondary);
          border-radius: 18px;
        }
        .cf-error p { margin: 0.25rem 0 0; }
        .cf-ticket-list {
          max-width: 1000px;
          margin: 0 auto;
          display: grid;
          gap: 0.95rem;
        }
        .cf-ticket {
          display: grid;
          grid-template-columns: 74px 1fr auto;
          align-items: center;
          gap: 1.35rem;
          padding: 1.25rem 1.45rem;
          border-radius: 20px;
          border-left: 4px solid var(--div-color);
        }
        .cf-ticket:hover { border-color: var(--div-color); }
        .cf-date-stamp {
          display: grid;
          place-items: center;
          padding: 0.55rem 0.4rem;
          border-radius: 14px;
          background: color-mix(in srgb, var(--div-color) 12%, transparent);
          border: 1px solid color-mix(in srgb, var(--div-color) 32%, transparent);
        }
        .cf-date-month {
          font-family: var(--font-mono);
          font-size: 0.68rem;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--div-color);
          letter-spacing: 0.08em;
        }
        .cf-date-day {
          font-family: var(--font-display);
          font-size: 1.65rem;
          font-weight: 800;
          line-height: 1.05;
          color: var(--text-primary);
        }
        .cf-ticket-top {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          flex-wrap: wrap;
          margin-bottom: 0.5rem;
        }
        .cf-ticket-top h3 { margin: 0; font-size: 1.15rem; color: var(--text-primary); }
        .cf-countdown-chip {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          font-weight: 700;
          padding: 0.2rem 0.6rem;
          border-radius: 999px;
          color: var(--div-color);
          background: color-mix(in srgb, var(--div-color) 12%, transparent);
          border: 1px solid color-mix(in srgb, var(--div-color) 28%, transparent);
        }
        .cf-ticket-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 0.65rem 1.35rem;
          color: var(--text-secondary);
          font-size: 0.88rem;
        }
        .cf-ticket-meta span { display: inline-flex; align-items: center; gap: 0.4rem; }
        .cf-ticket-side { display: flex; align-items: center; gap: 0.85rem; }
        .cf-platform-tag {
          padding: 0.35rem 0.85rem;
          border-radius: 999px;
          font-family: var(--font-mono);
          font-size: 0.75rem;
          font-weight: 700;
          background: color-mix(in srgb, var(--div-color) 14%, transparent);
          color: var(--div-color);
        }
        .cf-tip-bar {
          max-width: 1000px;
          margin: 2.5rem auto 0;
          padding: 1.15rem 1.45rem;
          border-radius: 16px;
          background: var(--surface-card);
          border: 1px dashed rgba(var(--accent-rgb), 0.38);
          color: var(--text-secondary);
          text-align: center;
          font-size: 0.94rem;
        }
        @media (max-width: 700px) {
          .cf-ticket { grid-template-columns: 64px 1fr; }
          .cf-ticket-side { grid-column: 1 / -1; justify-content: space-between; padding-top: 0.75rem; border-top: 1px solid var(--glass-border); }
        }
      `}</style>
    </PageShell>
  );
};

export default Contests;
