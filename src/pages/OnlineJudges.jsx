import React from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { ExternalLink, Trophy, AlertCircle } from 'lucide-react';
import { PageShell, SpotlightCard } from '../components/DesignUI';

const judges = [
  {
    title: "Codeforces",
    description: "The world's leading competitive programming platform for weekly contests and high-quality problem sets.",
    url: "https://codeforces.com/",
    logo: "/logos/cf_logo_clean.png",
    color: "#38bdf8"
  },
  {
    title: "CodeChef",
    description: "A popular platform based in India hosting monthly Long Challenges, Lunchtimes, and Cook-offs.",
    url: "https://www.codechef.com/",
    logo: "/logos/codechef_logo_clean.png",
    color: "#d97706"
  },
  {
    title: "AtCoder",
    description: "Highly rated Japanese contest site known for its beginner-to-expert balanced problem sets and smooth UI.",
    url: "https://atcoder.jp/",
    logo: "https://img.atcoder.jp/assets/favicon.png",
    color: "#94a3b8"
  },
  {
    title: "VJudge",
    description: "A Virtual Judge that pulls problems from dozens of OJs, perfect for university training and custom contests.",
    url: "https://vjudge.net/",
    logo: "/logos/vjudge_logo.png",
    color: "#10b981"
  },
  {
    title: "LightOJ",
    description: "A legendary platform for Bangladeshi coders, featuring a massive collection of categorized classic problems.",
    url: "https://lightoj.com/",
    logo: "/logos/light_ojf_logo_clean.png",
    color: "#06b6d4"
  },
  {
    category: 'practice',
    title: "LeetCode",
    description: "The standard platform for mastering algorithms and data structures for technical job interviews.",
    url: "https://leetcode.com/",
    logo: "/logos/leetcode_logo_clean.png",
    color: "#f59e0b"
  },
  {
    title: "Toph",
    description: "A modern Bangladeshi OJ hosting many prestigious university and national contests.",
    url: "https://toph.co/",
    logo: "/logos/toph_logo_clean.png",
    color: "#60a5fa"
  },
  {
    title: "HackerRank",
    description: "A popular platform for practicing coding skills and preparing for technical interviews with a wide variety of domain-specific challenges.",
    url: "https://www.hackerrank.com/",
    logo: "/logos/hackerrank_logo_clean.png",
    color: "#22c55e"
  }
];

const OnlineJudges = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.06 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 110, damping: 16 } }
  };

  return (
    <PageShell accent="cyan">
      <div className="container animate-fade-in oj-page">
        <div className="editorial-hero">
          <span className="eyebrow"><Trophy size={14} /> Arena Directory</span>
          <h1>
            Online <span className="font-serif-accent text-gradient">Judges</span>
          </h1>
          <p>
            Put your skills to the test on these world-class practicing platforms and start competing today.
          </p>

          <div className="oj-callout">
            <AlertCircle size={20} className="oj-callout-icon" />
            <div>
              <strong>Important:</strong> Try to participate in <strong>Codeforces</strong>, <strong>CodeChef</strong>, and <strong>AtCoder</strong> contests regularly. These three judges are the most important among them for your growth as a competitive programmer.
            </div>
          </div>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="oj-grid"
        >
          {judges.map((res, idx) => (
            <motion.div key={idx} variants={itemVariants} style={{ height: '100%' }}>
              <SpotlightCard className="oj-card" style={{ '--brand': res.color }}>
                <div className="oj-card-stripe" />
                <div className="oj-card-top">
                  <div className="oj-logo-well">
                    <img
                      src={res.logo}
                      alt={`${res.title} logo`}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                  <span className="oj-index">{String(idx + 1).padStart(2, '0')}</span>
                </div>

                <h3 className="oj-title">{res.title}</h3>
                <p className="oj-desc">{res.description}</p>

                <a
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="oj-btn"
                >
                  Start Practicing <ExternalLink size={16} />
                </a>
              </SpotlightCard>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <style>{`
        .oj-page { padding-top: 3.5rem; padding-bottom: 6rem; }
        .oj-callout {
          margin: 2rem auto 0;
          max-width: 780px;
          padding: 1.1rem 1.35rem;
          display: flex;
          align-items: flex-start;
          gap: 0.85rem;
          text-align: left;
          border-radius: 18px;
          background: rgba(245, 158, 11, 0.09);
          border: 1px solid rgba(245, 158, 11, 0.34);
          color: var(--text-primary);
          font-size: 0.96rem;
          line-height: 1.65;
        }
        .oj-callout-icon { color: #f59e0b; flex-shrink: 0; margin-top: 2px; }
        .oj-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr));
          gap: 1.35rem;
          max-width: 1260px;
          margin: 0 auto;
        }
        .oj-card {
          display: flex;
          flex-direction: column;
          height: 100%;
          padding: 1.75rem;
          border-radius: 24px;
        }
        .oj-card:hover {
          transform: translateY(-5px);
          border-color: var(--brand);
          box-shadow: 0 22px 50px -20px color-mix(in srgb, var(--brand) 45%, transparent);
        }
        .oj-card-stripe {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: var(--brand);
          opacity: 0.75;
        }
        .oj-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.25rem;
        }
        .oj-logo-well {
          width: 62px;
          height: 62px;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.94);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 10px;
          border: 1px solid rgba(15, 23, 42, 0.08);
          box-shadow: 0 6px 16px -8px rgba(0, 0, 0, 0.25);
        }
        .oj-logo-well img { width: 100%; height: 100%; object-fit: contain; }
        .oj-index {
          font-family: var(--font-mono);
          font-size: 0.78rem;
          font-weight: 700;
          color: var(--text-muted);
        }
        .oj-title {
          font-size: 1.48rem;
          color: var(--text-primary);
          margin-bottom: 0.6rem;
        }
        .oj-desc {
          color: var(--text-secondary);
          font-size: 0.96rem;
          line-height: 1.65;
          flex: 1;
          margin-bottom: 1.5rem;
        }
        .oj-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.55rem;
          width: 100%;
          padding: 0.8rem 1rem;
          border-radius: 999px;
          border: 1px solid var(--glass-border-strong);
          background: var(--surface-subtle);
          color: var(--text-primary);
          font-weight: 600;
          font-size: 0.92rem;
          transition: all 0.22s ease;
        }
        .oj-card:hover .oj-btn {
          background: var(--brand);
          border-color: var(--brand);
          color: #ffffff;
        }
      `}</style>
    </PageShell>
  );
};

export default OnlineJudges;
