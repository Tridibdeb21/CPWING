import React from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowUpRight, Map } from 'lucide-react';
import { Link } from 'react-router-dom';
import { roadmapData } from './roadmapData';
import { PageShell, ScrollProgressBar, SpotlightCard } from '../components/DesignUI';

const Roadmap = () => {
  return (
    <PageShell accent="violet">
      <ScrollProgressBar />
      <div className="container roadmap-page">
        <div className="editorial-hero">
          <span className="eyebrow"><Map size={14} /> Learning Skill Tree</span>
          <h1>
            Beginner's <span className="font-serif-accent text-gradient">Roadmap</span>
          </h1>
          <p>
            An interactive, step-by-step path from writing your first "Hello World" down to mastering advanced graph algorithms. Click on any phase to learn more.
          </p>
        </div>

        <div className="roadmap-timeline">
          <div className="roadmap-spine" aria-hidden="true" />
          {roadmapData.map((phase, idx) => (
            <motion.div
              key={phase.id || idx}
              className="roadmap-node-row"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.3) }}
            >
              <div className="roadmap-node-marker" aria-hidden="true">
                <span>{String(idx + 1).padStart(2, '0')}</span>
              </div>

              <SpotlightCard className="roadmap-card">
                <Link to={`/roadmap/${phase.id}`} className="roadmap-card-link">
                  <div className="roadmap-card-head">
                    <span className="roadmap-phase-badge">Phase {idx + 1}</span>
                    <ArrowUpRight size={20} className="roadmap-arrow" />
                  </div>

                  <h2 className="roadmap-phase-title">{phase.title}</h2>
                  <p className="roadmap-phase-desc">{phase.description}</p>

                  <ul className="roadmap-topic-grid">
                    {phase.topics.map((topic, i) => (
                      <li key={i} className="roadmap-topic-pill">
                        <CheckCircle2 size={15} className="roadmap-check" />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </Link>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>

      <style>{`
        .roadmap-page {
          padding-top: 3.5rem;
          padding-bottom: 6rem;
        }
        .roadmap-timeline {
          position: relative;
          max-width: 920px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 1.85rem;
        }
        .roadmap-spine {
          position: absolute;
          top: 24px;
          bottom: 24px;
          left: 25px;
          width: 2px;
          background: linear-gradient(180deg, var(--accent-primary), var(--accent-secondary), transparent);
          opacity: 0.45;
        }
        .roadmap-node-row {
          display: grid;
          grid-template-columns: 52px 1fr;
          gap: 1.25rem;
          align-items: start;
          position: relative;
        }
        .roadmap-node-marker {
          width: 52px;
          height: 52px;
          border-radius: 16px;
          display: grid;
          place-items: center;
          background: var(--surface-card-strong);
          border: 2px solid rgba(var(--accent-rgb), 0.55);
          box-shadow: 0 0 22px -4px rgba(var(--accent-rgb), 0.45);
          font-family: var(--font-mono);
          font-size: 0.88rem;
          font-weight: 700;
          color: var(--accent-primary);
          position: relative;
          z-index: 2;
          margin-top: 1.25rem;
          transition: transform 0.25s ease, background 0.25s ease, color 0.25s ease;
        }
        .roadmap-node-row:hover .roadmap-node-marker {
          transform: scale(1.08);
          background: var(--accent-primary);
          color: #ffffff;
        }
        .roadmap-card {
          padding: 0;
          border-radius: 24px;
        }
        .roadmap-card:hover {
          transform: translateY(-4px);
          border-color: rgba(var(--accent-rgb), 0.52);
        }
        .roadmap-card-link {
          display: block;
          padding: 1.85rem 2rem;
        }
        .roadmap-card-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 0.9rem;
        }
        .roadmap-phase-badge {
          display: inline-flex;
          padding: 0.3rem 0.82rem;
          border-radius: 999px;
          font-family: var(--font-mono);
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #ffffff;
          background: var(--accent-gradient);
          box-shadow: 0 8px 18px -8px rgba(var(--accent-rgb), 0.65);
        }
        .roadmap-arrow {
          color: var(--text-muted);
          transition: transform 0.25s ease, color 0.25s ease;
        }
        .roadmap-card:hover .roadmap-arrow {
          color: var(--accent-primary);
          transform: translate(3px, -3px);
        }
        .roadmap-phase-title {
          font-size: clamp(1.3rem, 3vw, 1.7rem);
          color: var(--text-primary);
          margin: 0 0 0.55rem;
          transition: color 0.2s ease;
        }
        .roadmap-card:hover .roadmap-phase-title {
          color: var(--accent-primary);
        }
        .roadmap-phase-desc {
          color: var(--text-secondary);
          font-size: 1rem;
          line-height: 1.68;
          margin-bottom: 1.35rem;
        }
        .roadmap-topic-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 0.65rem;
        }
        .roadmap-topic-pill {
          display: flex;
          align-items: center;
          gap: 0.55rem;
          padding: 0.52rem 0.8rem;
          border-radius: 10px;
          background: var(--surface-subtle);
          border: 1px solid var(--glass-border);
          color: var(--text-primary);
          font-size: 0.88rem;
        }
        .roadmap-check {
          color: var(--accent-secondary);
          flex-shrink: 0;
        }
        @media (max-width: 640px) {
          .roadmap-spine { left: 19px; }
          .roadmap-node-row { grid-template-columns: 40px 1fr; gap: 0.75rem; }
          .roadmap-node-marker { width: 40px; height: 40px; font-size: 0.76rem; border-radius: 12px; }
          .roadmap-card-link { padding: 1.35rem; }
          .roadmap-topic-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </PageShell>
  );
};

export default Roadmap;
