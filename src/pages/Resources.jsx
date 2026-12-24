import React, { useState } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { ExternalLink, Book, Globe, Code, Layers, FileText, PlayCircle, GitFork, MonitorPlay, Library } from 'lucide-react';
import { PageShell, SpotlightCard } from '../components/DesignUI';

const resources = [
  {
    title: "CP-Algorithms",
    description: "The gold standard for learning competitive programming algorithms with detailed theory and code examples.",
    url: "https://cp-algorithms.com/",
    icon: <Globe size={24} />,
    color: "#06b6d4",
    tag: "Website"
  },
  {
    title: "USACO Guide",
    description: "A highly structured, curriculum-based learning platform that focuses on problem-solving quality and progression.",
    url: "https://usaco.guide/",
    icon: <Book size={24} />,
    color: "#818cf8",
    tag: "Website"
  },
  {
    title: "CS Academy",
    description: "Features a great algorithm library, online contests, and excellent visualization tools for graphs and trees.",
    url: "https://csacademy.com/",
    icon: <Layers size={24} />,
    color: "#10b981",
    tag: "Website"
  },
  {
    title: "Programiz",
    description: "The best place for beginners to master C and C++ syntax through simple, step-by-step tutorials.",
    url: "https://www.programiz.com/cpp-programming",
    icon: <Code size={24} />,
    color: "#6366f1",
    tag: "Website"
  },
  {
    title: "GeeksforGeeks",
    description: "A colossal library covering almost every coding problem, data structure, and technical concept imaginable.",
    url: "https://www.geeksforgeeks.org/competitive-programming-a-complete-guide/",
    icon: <FileText size={24} />,
    color: "#22c55e",
    tag: "Website"
  },
  {
    title: "TLE Eliminators CP Sheet",
    description: "A handpicked Codeforces problem sheet curated to build rating and problem-solving depth in a structured order.",
    url: "https://www.tle-eliminators.com/cp-sheet",
    icon: <Book size={24} />,
    color: "#ef4444",
    tag: "Handpicked Sheet"
  },
  {
    title: "A Code Daily",
    description: "A focused practice platform with curated daily-style problems to keep your CP preparation consistent.",
    url: "https://acodedaily.com/",
    icon: <Code size={24} />,
    color: "#06b6d4",
    tag: "Practice Site"
  },
  {
    title: "CF Tracker — All Contest Tracking",
    description: "Track upcoming and ongoing Codeforces contests in one place with a clean, contest-first view.",
    url: "https://cftracker.netlify.app/contests",
    icon: <MonitorPlay size={24} />,
    color: "#f59e0b",
    tag: "Contest Tracker"
  }
];

const videoTutorials = [
  {
    title: "C++ Full Course for Beginners",
    description: "A complete, beginner-friendly playlist for learning C++ from scratch — the essential language for competitive programming. Covers syntax, OOP, STL, and more.",
    url: "https://www.youtube.com/watch?v=0T4mPpbNs_8&list=PLgH5QX0i9K3q0ZKeXtF--CZ0PdH1sSbYL",
    icon: <PlayCircle size={24} />,
    color: "#ef4444",
    tag: "Learn C++",
    label: "YouTube Playlist"
  },
  {
    title: "DSA Full Course",
    description: "Master Data Structures & Algorithms step by step with this in-depth playlist. Perfect for building the problem-solving foundation needed in contests.",
    url: "https://www.youtube.com/watch?v=0bHoB32fuj0&list=PLgUwDviBIf0oF6QL8m22w1hIDC1vJ_BHz",
    icon: <MonitorPlay size={24} />,
    color: "#f59e0b",
    tag: "Learn DSA",
    label: "YouTube Playlist"
  },
  {
    title: "Contest Editorials & Post-Contest Discussion",
    description: "Watch contest editorials and post-contest discussions to understand official approaches, alternative ideas, and practical problem-solving patterns.",
    url: "https://www.youtube.com/@TLE_Eliminators",
    icon: <PlayCircle size={24} />,
    color: "#fb7185",
    tag: "Editorials",
    label: "YouTube Channel"
  }
];

const codeResources = [
  {
    title: "Competitive Programmer's Code Library",
    description: "A comprehensive code template library by Shahjalal Shohag — one of Bangladesh's top competitive programmers. Contains ready-to-use implementations of almost every algorithm you'll ever need in a contest.",
    url: "https://github.com/ShahjalalShohag/code-library",
    icon: <GitFork size={24} />,
    color: "#94a3b8",
    tag: "Code Templates",
    label: "GitHub Repository"
  }
];

const Resources = () => {
  const [tab, setTab] = useState('all');

  const ResourceCard = ({ res, btnLabel = "Visit Website" }) => (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      style={{ height: '100%' }}
    >
      <SpotlightCard className="res-card" style={{ '--rc': res.color }}>
        <div className="res-card-top">
          <div className="res-icon-well" style={{ color: res.color, background: `${res.color}1c`, borderColor: `${res.color}38` }}>
            {res.icon}
          </div>
          {res.tag && (
            <span className="res-tag" style={{ color: res.color, background: `${res.color}16`, borderColor: `${res.color}38` }}>
              {res.tag}
            </span>
          )}
        </div>

        <h3 className="res-title">{res.title}</h3>
        {res.label && <p className="res-label" style={{ color: res.color }}>📌 {res.label}</p>}
        <p className="res-desc">{res.description}</p>

        <a href={res.url} target="_blank" rel="noopener noreferrer" className="res-btn">
          {btnLabel} <ExternalLink size={15} />
        </a>
      </SpotlightCard>
    </motion.div>
  );

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'videos', label: 'Video Tutorials' },
    { id: 'code', label: 'Code Templates' },
    { id: 'websites', label: 'Websites & Platforms' }
  ];

  return (
    <PageShell accent="cyan">
      <div className="container animate-fade-in res-page">
        <div className="editorial-hero">
          <span className="eyebrow"><Library size={14} /> Curated Vault</span>
          <h1>
            <span className="font-serif-accent text-gradient">Resources</span>
          </h1>
          <p>
            We've curated the best platforms, video tutorials, and code templates to accelerate your competitive programming journey.
          </p>

          <div className="res-tabs">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`res-tab-btn ${tab === item.id ? 'is-active' : ''}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {(tab === 'all' || tab === 'videos') && (
          <section className="res-section">
            <div className="res-sec-head">
              <span className="res-bar" style={{ background: '#ef4444' }} />
              <h2>🎥 Video Tutorials</h2>
              <span className="res-count">{videoTutorials.length}</span>
            </div>
            <div className="res-grid">
              {videoTutorials.map((res, idx) => <ResourceCard key={idx} res={res} btnLabel="Watch Now" />)}
            </div>
          </section>
        )}

        {(tab === 'all' || tab === 'code') && (
          <section className="res-section">
            <div className="res-sec-head">
              <span className="res-bar" style={{ background: '#94a3b8' }} />
              <h2>📦 Code Templates</h2>
              <span className="res-count">{codeResources.length}</span>
            </div>
            <div className="res-grid">
              {codeResources.map((res, idx) => <ResourceCard key={idx} res={res} btnLabel="Open on GitHub" />)}
            </div>
          </section>
        )}

        {(tab === 'all' || tab === 'websites') && (
          <section className="res-section">
            <div className="res-sec-head">
              <span className="res-bar" style={{ background: 'var(--accent-primary)' }} />
              <h2>🌐 Websites & Platforms</h2>
              <span className="res-count">{resources.length}</span>
            </div>
            <div className="res-grid">
              {resources.map((res, idx) => <ResourceCard key={idx} res={res} btnLabel="Visit Website" />)}
            </div>
          </section>
        )}
      </div>

      <style>{`
        .res-page { padding-top: 3.5rem; padding-bottom: 6rem; }
        .res-tabs {
          display: inline-flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.45rem;
          margin-top: 2rem;
          padding: 0.4rem;
          border-radius: 999px;
          background: var(--surface-card);
          border: 1px solid var(--glass-border);
        }
        .res-tab-btn {
          padding: 0.5rem 1.05rem;
          border-radius: 999px;
          border: 0;
          background: transparent;
          color: var(--text-secondary);
          font-family: var(--font-body);
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .res-tab-btn:hover { color: var(--text-primary); }
        .res-tab-btn.is-active {
          background: var(--accent-gradient);
          color: #ffffff;
          box-shadow: 0 8px 18px -8px rgba(var(--accent-rgb), 0.7);
        }
        .res-section { margin-bottom: 3.75rem; }
        .res-sec-head {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          margin-bottom: 1.5rem;
        }
        .res-bar { width: 5px; height: 28px; border-radius: 999px; }
        .res-sec-head h2 { margin: 0; font-size: clamp(1.35rem, 3.6vw, 1.85rem); }
        .res-count {
          font-family: var(--font-mono);
          font-size: 0.74rem;
          font-weight: 700;
          color: var(--text-muted);
          background: var(--surface-subtle);
          border: 1px solid var(--glass-border);
          padding: 0.2rem 0.6rem;
          border-radius: 999px;
        }
        .res-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
          gap: 1.35rem;
        }
        .res-card {
          display: flex;
          flex-direction: column;
          height: 100%;
          padding: 1.7rem;
          border-radius: 24px;
        }
        .res-card:hover { transform: translateY(-5px); border-color: var(--rc); }
        .res-card-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem; gap: 0.5rem; }
        .res-icon-well {
          width: 52px;
          height: 52px;
          border-radius: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid transparent;
        }
        .res-tag {
          font-family: var(--font-mono);
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          padding: 0.28rem 0.7rem;
          border-radius: 999px;
          border: 1px solid transparent;
        }
        .res-title { font-size: 1.35rem; margin-bottom: 0.45rem; color: var(--text-primary); }
        .res-label { font-family: var(--font-mono); font-size: 0.76rem; font-weight: 600; margin-bottom: 0.65rem; }
        .res-desc { color: var(--text-secondary); font-size: 0.95rem; line-height: 1.66; flex: 1; margin-bottom: 1.4rem; }
        .res-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.55rem;
          width: 100%;
          padding: 0.78rem 1rem;
          border-radius: 999px;
          border: 1px solid var(--glass-border-strong);
          background: var(--surface-subtle);
          color: var(--text-primary);
          font-weight: 600;
          font-size: 0.9rem;
          transition: all 0.22s ease;
        }
        .res-card:hover .res-btn { background: var(--rc); border-color: var(--rc); color: #ffffff; }
      `}</style>
    </PageShell>
  );
};

export default Resources;
