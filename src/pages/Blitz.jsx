import React from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { Swords, Timer, ShieldCheck, Rocket, Trophy, ExternalLink, Users, GitBranch, BarChart3, MessageSquareHeart } from 'lucide-react';
import { PageShell, SpotlightCard } from '../components/DesignUI';

const steps = [
  'Go to Arena and create or join a room.',
  'Share the room ID. When both players are ready, press Start.',
  'Open the shown Codeforces problem and submit there.',
  'First accepted solution locks that problem for everyone.',
  'A 1-minute break starts, then the next problem appears with updated scores.'
];

const fairPlay = [
  'Both players always see the same problem at the same time.',
  'Once a player solves, that problem is locked and no more points can be gained on it.',
  'Every solve triggers a 1-minute cooldown before the next problem arrives.',
  'Scores sync live from Codeforces submissions with no manual judging.'
];

const beginnerFriendly = [
  'Simple flow: join a room, read one problem, submit on Codeforces.',
  'Use any language accepted by Codeforces.',
  'Timers and locks are automatic, so you focus only on solving.'
];

const sections = [
  {
    title: 'Arena',
    icon: <Swords size={20} />,
    text: 'Create rooms and play head-to-head Codeforces duels in real time.'
  },
  {
    title: 'Bracket',
    icon: <GitBranch size={20} />,
    text: 'Chain multiple duels into tournament style progression.'
  },
  {
    title: 'Head-to-Head',
    icon: <Users size={20} />,
    text: 'Compare any two handles based on past blitz battles.'
  },
  {
    title: 'Results and Profiles',
    icon: <BarChart3 size={20} />,
    text: 'Track archives, streaks, and per-handle performance history.'
  },
  {
    title: 'Feedback',
    icon: <MessageSquareHeart size={20} />,
    text: 'Report issues directly. Fixes are prioritized quickly.'
  }
];

const Blitz = () => {
  return (
    <PageShell accent="crimson">
      <div className="container blitz-page">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="glass-panel blitz-hero"
        >
          <span className="blitz-kicker"><Rocket size={14} /> Live Duel Platform</span>
          <h1>
            Blitz<span className="font-serif-accent text-gradient">1v1</span>
            <span className="blitz-subhead">Codeforces duels, one shared problem at a time.</span>
          </h1>
          <p className="blitz-hero-copy">
            Quick, fair Codeforces face-offs with nothing to install or configure. Two players get the same problem
            at the same moment, race to solve first, and move through timed rounds with live score sync.
          </p>

          <div className="blitz-link-note" role="note" aria-label="Blitz1v1 website note">
            <span className="blitz-link-chip"><ExternalLink size={13} /> Blitz Website</span>
            <span className="blitz-link-copy">
              Below link will redirect to new website made by team <a href="https://codeforces.com/profile/MishkatIT" target="_blank" rel="noopener noreferrer" className="blitz-credit-link">MishkatIT</a>. Interested in playing blitz? Check it out.
            </span>
          </div>

          <div className="blitz-cta-row">
            <a
              href="https://blitz1v1.onrender.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              style={{ padding: '0.95rem 1.7rem', fontSize: '1rem' }}
            >
              Open Blitz1v1 <ExternalLink size={17} />
            </a>
            <div className="blitz-meta">
              <Timer size={15} />
              1-minute cooldown between locked rounds
            </div>
          </div>
        </motion.section>

        <div className="blitz-grid">
          <SpotlightCard className="blitz-card">
            <h2><span className="blitz-h-icon"><Swords size={19} /></span> What Blitz1v1 Is</h2>
            <p>
              Two players see the same Codeforces problem, automatically picked at the same time. Whoever solves first
              gets the point. Once solved, that problem is locked and no later submissions count on that round.
            </p>
          </SpotlightCard>

          <SpotlightCard className="blitz-card">
            <h2><span className="blitz-h-icon"><Trophy size={19} /></span> How a Duel Runs</h2>
            <ol className="blitz-steps">
              {steps.map((step, idx) => (
                <li key={step}>
                  <span>0{idx + 1}</span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
          </SpotlightCard>
        </div>

        <div className="blitz-grid" style={{ marginTop: '1.25rem' }}>
          <SpotlightCard className="blitz-card">
            <h2><span className="blitz-h-icon"><ShieldCheck size={19} /></span> Fair-Play Rules</h2>
            <ul className="blitz-bullets">
              {fairPlay.map((rule) => <li key={rule}>{rule}</li>)}
            </ul>
          </SpotlightCard>

          <SpotlightCard className="blitz-card">
            <h2><span className="blitz-h-icon"><Rocket size={19} /></span> Why Beginners Can Play</h2>
            <ul className="blitz-bullets">
              {beginnerFriendly.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </SpotlightCard>
        </div>

        <section className="glass-panel blitz-map-panel">
          <h2 className="blitz-section-title">Where Everything Lives</h2>
          <div className="blitz-section-grid">
            {sections.map((section) => (
              <article key={section.title} className="blitz-mini-card">
                <div className="blitz-mini-head">
                  <span className="blitz-mini-icon">{section.icon}</span>
                  <span>{section.title}</span>
                </div>
                <p>{section.text}</p>
              </article>
            ))}
          </div>
        </section>
      </div>

      <style>{`
        .blitz-page { padding-top: 3.5rem; padding-bottom: 6rem; }
        .blitz-hero {
          padding: clamp(1.75rem, 4.5vw, 3.2rem);
          border-radius: 30px;
          margin-bottom: 1.5rem;
          position: relative;
          overflow: hidden;
          background:
            radial-gradient(ellipse 65% 75% at 92% 10%, rgba(var(--accent-rgb), 0.18), transparent 55%),
            radial-gradient(ellipse 55% 60% at 8% 90%, rgba(var(--accent-2-rgb), 0.12), transparent 55%),
            var(--surface-card);
        }
        .blitz-kicker {
          display: inline-flex;
          align-items: center;
          gap: 0.42rem;
          margin-bottom: 1.1rem;
          font-family: var(--font-mono);
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--accent-primary);
          border: 1px solid rgba(var(--accent-rgb), 0.35);
          background: rgba(var(--accent-rgb), 0.12);
          border-radius: 999px;
          padding: 0.36rem 0.85rem;
        }
        .blitz-hero h1 {
          margin: 0;
          font-size: clamp(2.4rem, 7vw, 4.4rem);
          line-height: 1.04;
          color: var(--text-primary);
        }
        .blitz-subhead {
          display: block;
          margin-top: 0.65rem;
          font-family: var(--font-body);
          font-size: clamp(1.05rem, 2.8vw, 1.4rem);
          color: var(--text-secondary);
          font-weight: 500;
          letter-spacing: -0.01em;
        }
        .blitz-hero-copy {
          margin: 1.25rem 0 1.5rem;
          max-width: 780px;
          color: var(--text-secondary);
          line-height: 1.75;
          font-size: 1.04rem;
        }
        .blitz-link-note {
          display: grid;
          gap: 0.48rem;
          padding: 0.9rem 1.15rem;
          border-radius: 16px;
          border: 1px solid rgba(var(--accent-rgb), 0.3);
          background: var(--surface-subtle);
          margin-bottom: 1.5rem;
        }
        .blitz-link-chip {
          width: fit-content;
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          border-radius: 999px;
          border: 1px solid rgba(var(--accent-rgb), 0.35);
          background: rgba(var(--accent-rgb), 0.12);
          color: var(--accent-primary);
          font-family: var(--font-mono);
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          padding: 0.24rem 0.6rem;
        }
        .blitz-link-copy { color: var(--text-secondary); font-size: 0.93rem; line-height: 1.6; }
        .blitz-credit-link {
          color: var(--accent-primary);
          font-weight: 700;
          padding: 0.1rem 0.42rem;
          border-radius: 6px;
          background: rgba(var(--accent-rgb), 0.14);
          border: 1px solid rgba(var(--accent-rgb), 0.35);
        }
        .blitz-credit-link:hover { background: var(--accent-primary); color: #ffffff; }
        .blitz-cta-row { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; }
        .blitz-meta {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          color: var(--text-primary);
          border: 1px solid var(--glass-border-strong);
          background: var(--surface-subtle);
          border-radius: 999px;
          padding: 0.62rem 1rem;
          font-family: var(--font-mono);
          font-size: 0.8rem;
          font-weight: 600;
        }
        .blitz-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
          gap: 1.25rem;
        }
        .blitz-card { border-radius: 24px; }
        .blitz-card h2 {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          font-size: 1.28rem;
          margin-bottom: 1rem;
          color: var(--text-primary);
        }
        .blitz-h-icon {
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          border-radius: 11px;
          background: rgba(var(--accent-rgb), 0.13);
          border: 1px solid rgba(var(--accent-rgb), 0.28);
          color: var(--accent-primary);
        }
        .blitz-card p { color: var(--text-secondary); line-height: 1.75; margin: 0; }
        .blitz-steps { display: grid; gap: 0.65rem; }
        .blitz-steps li {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          padding: 0.6rem 0.8rem;
          border-radius: 12px;
          background: var(--surface-subtle);
          border: 1px solid var(--glass-border);
        }
        .blitz-steps span { font-family: var(--font-mono); font-size: 0.75rem; font-weight: 700; color: var(--accent-primary); margin-top: 2px; }
        .blitz-steps p { font-size: 0.94rem; line-height: 1.55; }
        .blitz-bullets { display: grid; gap: 0.65rem; }
        .blitz-bullets li {
          position: relative;
          padding-left: 1.25rem;
          color: var(--text-secondary);
          line-height: 1.65;
          font-size: 0.96rem;
        }
        .blitz-bullets li::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0.62em;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--accent-primary);
        }
        .blitz-map-panel { margin-top: 1.35rem; border-radius: 26px; }
        .blitz-section-title { font-size: clamp(1.35rem, 3.2vw, 1.75rem); margin-bottom: 1.25rem; }
        .blitz-section-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
          gap: 1rem;
        }
        .blitz-mini-card {
          border: 1px solid var(--glass-border);
          background: var(--surface-subtle);
          border-radius: 16px;
          padding: 1.1rem;
          transition: transform 0.22s ease, border-color 0.22s ease;
        }
        .blitz-mini-card:hover {
          transform: translateY(-3px);
          border-color: rgba(var(--accent-rgb), 0.45);
        }
        .blitz-mini-head {
          display: flex;
          align-items: center;
          gap: 0.55rem;
          color: var(--text-primary);
          font-weight: 700;
          margin-bottom: 0.55rem;
        }
        .blitz-mini-icon { color: var(--accent-primary); display: inline-flex; }
        .blitz-mini-card p { margin: 0; color: var(--text-secondary); font-size: 0.91rem; line-height: 1.6; }
      `}</style>
    </PageShell>
  );
};

export default Blitz;
