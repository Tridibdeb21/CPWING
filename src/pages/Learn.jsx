import React from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, BookOpen, Braces, Code2, PenTool, Sparkles } from 'lucide-react';
import { guideData } from './guideData';
import { PageShell, ScrollProgressBar, SpotlightCard } from '../components/DesignUI';

const Learn = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 110, damping: 16 } }
  };

  return (
    <PageShell accent="indigo">
      <ScrollProgressBar />
      <div className="container animate-fade-in learn-page">
        <section className="learn-hero">
          <div className="learn-hero-copy">
            <span className="eyebrow"><BookOpen size={14} /> LEARNING PATH / START HERE</span>
            <h1>Learn to think like a <span className="font-serif-accent text-gradient">problem solver.</span></h1>
            <p>Explore competitive programming one idea at a time. Start with the fundamentals, then build the habits and confidence to take on contests.</p>
            <div className="learn-hero-actions">
            <Link to="/whiteboard" className="btn-secondary">
                <PenTool size={16} /> Try the dry-run whiteboard
            </Link>
              <a href="#learn-topics" className="learn-browse-link">Browse lessons <ArrowDown size={16} /></a>
            </div>
          </div>

          <aside className="learn-route-card" aria-label="Learning route overview">
            <div className="learn-route-topline">
              <span>CP WING <b>/</b> LEARN</span>
              <Sparkles size={16} />
            </div>
            <div className="learn-route-orbit" aria-hidden="true">
              <span className="learn-orbit-ring learn-orbit-ring-one" />
              <span className="learn-orbit-ring learn-orbit-ring-two" />
              <span className="learn-orbit-node learn-orbit-node-one">01</span>
              <span className="learn-orbit-node learn-orbit-node-two">CP</span>
              <span className="learn-orbit-node learn-orbit-node-three"><Braces size={17} /></span>
              <div className="learn-orbit-core"><Code2 size={31} /><span>THINK<br />· BUILD · SOLVE</span></div>
            </div>
            <div className="learn-route-footer">
              <span>YOUR STARTING POINT</span>
              <strong>{String(guideData.length).padStart(2, '0')} bite-size lessons</strong>
              <small>Follow the sequence or jump into a topic.</small>
            </div>
          </aside>
        </section>

        <div className="learn-section-heading" id="learn-topics">
          <div>
            <span className="eyebrow">THE CURRICULUM</span>
            <h2>Build your <span className="font-serif-accent text-gradient">foundation.</span></h2>
          </div>
          <span className="learn-lesson-count">{guideData.length} LESSONS</span>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="learn-ledger"
        >
          {guideData.map((item, idx) => (
            <motion.div key={item.id} variants={itemVariants}>
              <SpotlightCard className="learn-row-card">
                <Link to={`/topic/${item.id}`} className="learn-row-link">
                  <div className="learn-card-topline">
                    <span className="learn-index-num">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="topic-kicker">LESSON {String(idx + 1).padStart(2, '0')}</span>
                    <Braces size={22} className="learn-card-code-icon" aria-hidden="true" />
                  </div>
                  <div className="learn-body-col">
                    <h3 className="row-title">{item.title.replace(/^\d+\.\s*/, '')}</h3>
                    <p className="row-summary">{item.summary}</p>
                    <div className="learn-card-footer">
                      <span className="row-cta">Explore lesson <ArrowUpRight size={17} /></span>
                      <span className="learn-card-type">CONCEPT GUIDE</span>
                    </div>
                  </div>
                </Link>
              </SpotlightCard>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <style>{`
        .learn-page {
          padding: 3.5rem 1.25rem 6rem;
        }
        .learn-hero {
          display: grid;
          grid-template-columns: minmax(0, 1.15fr) minmax(290px, 0.75fr);
          align-items: center;
          gap: clamp(2.5rem, 7vw, 6rem);
          max-width: 1100px;
          margin: 0 auto 6rem;
        }
        .learn-hero-copy .eyebrow,
        .learn-section-heading .eyebrow {
          font-family: var(--font-mono);
          letter-spacing: 0.12em;
        }
        .learn-hero-copy h1 {
          max-width: 740px;
          margin: 1.25rem 0 1.35rem;
          font-size: clamp(2.8rem, 6vw, 5.1rem);
          line-height: 1;
          letter-spacing: -0.055em;
        }
        .learn-hero-copy > p {
          max-width: 610px;
          color: var(--text-secondary);
          font-size: clamp(1rem, 1.5vw, 1.14rem);
          line-height: 1.8;
        }
        .learn-hero-actions {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 1.25rem;
          margin-top: 2rem;
        }
        .learn-browse-link {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          color: var(--text-primary);
          font-size: 0.9rem;
          font-weight: 700;
          transition: color 0.2s ease, gap 0.2s ease;
        }
        .learn-browse-link:hover {
          color: var(--accent-primary);
          gap: 0.7rem;
        }
        .learn-route-card {
          position: relative;
          display: flex;
          min-height: 420px;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
          padding: 1.35rem 1.5rem 1.5rem;
          border: 1px solid rgba(var(--accent-rgb), 0.28);
          border-radius: 28px;
          background:
            radial-gradient(ellipse at 50% 45%, rgba(var(--accent-rgb), 0.2), transparent 58%),
            linear-gradient(145deg, rgba(var(--accent-rgb), 0.09), rgba(15, 23, 42, 0.15));
          box-shadow: 0 24px 80px rgba(2, 6, 23, 0.14);
          isolation: isolate;
        }
        .learn-route-card::before {
          position: absolute;
          z-index: -1;
          inset: 0;
          background-image: linear-gradient(rgba(var(--accent-rgb), 0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(var(--accent-rgb), 0.07) 1px, transparent 1px);
          background-size: 28px 28px;
          content: '';
          mask-image: linear-gradient(to bottom, black, transparent 80%);
        }
        .learn-route-topline {
          display: flex;
          align-items: center;
          justify-content: space-between;
          color: var(--text-secondary);
          font-family: var(--font-mono);
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.11em;
        }
        .learn-route-topline b {
          padding: 0 0.35rem;
          color: var(--accent-primary);
        }
        .learn-route-topline svg {
          color: var(--accent-primary);
        }
        .learn-route-orbit {
          position: relative;
          display: grid;
          width: min(250px, 75vw);
          aspect-ratio: 1;
          place-items: center;
          align-self: center;
          margin: 0.5rem auto;
        }
        .learn-orbit-ring {
          position: absolute;
          inset: 9%;
          border: 1px solid rgba(var(--accent-rgb), 0.28);
          border-radius: 50%;
        }
        .learn-orbit-ring-one {
          animation: learn-orbit-spin 24s linear infinite;
          border-style: dashed;
        }
        .learn-orbit-ring-two {
          inset: 22%;
          border-color: rgba(var(--accent-2-rgb), 0.42);
          border-style: dotted;
        }
        .learn-orbit-node {
          position: absolute;
          z-index: 1;
          display: grid;
          width: 38px;
          height: 38px;
          place-items: center;
          border: 1px solid rgba(var(--accent-rgb), 0.35);
          border-radius: 50%;
          background: var(--bg-primary);
          color: var(--accent-primary);
          font-family: var(--font-mono);
          font-size: 0.68rem;
          font-weight: 800;
          box-shadow: 0 0 24px rgba(var(--accent-rgb), 0.2);
        }
        .learn-orbit-node-one { top: 10%; left: 18%; }
        .learn-orbit-node-two { top: 25%; right: 6%; }
        .learn-orbit-node-three { right: 18%; bottom: 8%; }
        .learn-orbit-core {
          display: flex;
          width: 116px;
          height: 116px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.65rem;
          border: 1px solid rgba(var(--accent-rgb), 0.42);
          border-radius: 34px;
          background: linear-gradient(145deg, rgba(var(--accent-rgb), 0.22), rgba(var(--accent-2-rgb), 0.12));
          color: var(--accent-primary);
          transform: rotate(-8deg);
          box-shadow: 0 18px 50px rgba(2, 6, 23, 0.18);
        }
        .learn-orbit-core svg,
        .learn-orbit-core span {
          transform: rotate(8deg);
        }
        .learn-orbit-core span {
          color: var(--text-secondary);
          font-family: var(--font-mono);
          font-size: 0.53rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-align: center;
        }
        .learn-route-footer {
          display: grid;
          gap: 0.45rem;
          padding-top: 1.1rem;
          border-top: 1px solid rgba(var(--accent-rgb), 0.2);
        }
        .learn-route-footer > span {
          color: var(--accent-primary);
          font-family: var(--font-mono);
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.12em;
        }
        .learn-route-footer strong {
          color: var(--text-primary);
          font-size: 1.25rem;
        }
        .learn-route-footer small {
          color: var(--text-secondary);
          font-size: 0.83rem;
        }
        @keyframes learn-orbit-spin {
          to { transform: rotate(360deg); }
        }
        .learn-section-heading {
          display: flex;
          max-width: 1100px;
          align-items: end;
          justify-content: space-between;
          gap: 1rem;
          margin: 0 auto 1.75rem;
        }
        .learn-section-heading h2 {
          margin: 0.5rem 0 0;
          font-size: clamp(1.9rem, 4vw, 2.8rem);
          letter-spacing: -0.04em;
        }
        .learn-lesson-count {
          flex: 0 0 auto;
          padding: 0.5rem 0.75rem;
          border: 1px solid rgba(var(--accent-rgb), 0.3);
          border-radius: 999px;
          background: rgba(var(--accent-rgb), 0.09);
          color: var(--accent-primary);
          font-family: var(--font-mono);
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.08em;
        }
        .learn-ledger {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1.1rem;
          max-width: 1100px;
          margin: 0 auto;
        }
        .learn-row-card {
          position: relative;
          height: 100%;
          min-height: 300px;
          padding: 0;
          overflow: hidden;
          border-radius: 22px;
          transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
        }
        .learn-row-card:nth-child(3n + 2) {
          background-image: radial-gradient(ellipse at 100% 0%, rgba(var(--accent-2-rgb), 0.11), transparent 58%);
        }
        .learn-row-card:nth-child(3n) {
          background-image: radial-gradient(ellipse at 100% 0%, rgba(var(--accent-rgb), 0.14), transparent 58%);
        }
        .learn-row-card:hover {
          transform: translateY(-5px);
          border-color: rgba(var(--accent-rgb), 0.5);
          box-shadow: 0 18px 46px rgba(2, 6, 23, 0.16);
        }
        .learn-row-link {
          display: flex;
          min-height: 300px;
          height: 100%;
          flex-direction: column;
          padding: 1.4rem 1.4rem 1.25rem;
        }
        .learn-card-topline {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
        }
        .learn-index-num {
          font-family: var(--font-display);
          font-size: 2.2rem;
          font-weight: 800;
          line-height: 1;
          letter-spacing: -0.04em;
          background: var(--accent-gradient);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .topic-kicker {
          display: inline-flex;
          font-family: var(--font-mono);
          font-size: 0.7rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: var(--accent-primary);
          background: rgba(var(--accent-rgb), 0.12);
          border: 1px solid rgba(var(--accent-rgb), 0.28);
          border-radius: 999px;
          padding: 0.25rem 0.65rem;
        }
        .learn-card-code-icon {
          margin-left: auto;
          color: var(--accent-primary);
          opacity: 0.65;
        }
        .learn-body-col {
          display: flex;
          flex: 1;
          flex-direction: column;
        }
        .row-title {
          font-size: clamp(1.25rem, 1.7vw, 1.55rem);
          color: var(--text-primary);
          line-height: 1.25;
          margin: 0 0 0.7rem;
          transition: color 0.2s ease;
        }
        .learn-row-card:hover .row-title {
          color: var(--accent-primary);
        }
        .row-summary {
          color: var(--text-secondary);
          font-size: 0.94rem;
          line-height: 1.7;
          margin-bottom: 1.2rem;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 4;
          overflow: hidden;
        }
        .learn-card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          margin-top: auto;
          padding-top: 0.9rem;
          border-top: 1px solid rgba(var(--accent-rgb), 0.16);
        }
        .row-cta {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-family: var(--font-mono);
          font-size: 0.78rem;
          font-weight: 700;
          color: var(--accent-primary);
          transition: gap 0.2s ease;
        }
        .learn-row-card:hover .row-cta {
          gap: 0.6rem;
        }
        .learn-card-type {
          color: var(--text-secondary);
          font-family: var(--font-mono);
          font-size: 0.58rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          opacity: 0.75;
        }
        @media (max-width: 1000px) {
          .learn-hero {
            grid-template-columns: minmax(0, 1fr) minmax(260px, 0.75fr);
            gap: 2.5rem;
          }
          .learn-ledger {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 700px) {
          .learn-page { padding-top: 2rem; }
          .learn-hero {
            grid-template-columns: 1fr;
            gap: 2.5rem;
            margin-bottom: 4rem;
          }
          .learn-hero-copy h1 { font-size: clamp(2.75rem, 12vw, 4.3rem); }
          .learn-route-card { min-height: 390px; }
          .learn-route-orbit { width: min(225px, 65vw); }
          .learn-section-heading { align-items: start; }
          .learn-ledger { grid-template-columns: 1fr; }
          .learn-row-card,
          .learn-row-link { min-height: 260px; }
          .learn-row-card:hover {
            transform: translateY(-3px);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .learn-orbit-ring-one { animation: none; }
        }
      `}</style>
    </PageShell>
  );
};

export default Learn;
