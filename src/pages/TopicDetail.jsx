import React from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { guideData } from './guideData';
import { PageShell, ScrollProgressBar } from '../components/DesignUI';

const getTextFromChildren = (children) => {
  if (typeof children === 'string') return children;
  if (Array.isArray(children)) return children.map(getTextFromChildren).join('');
  if (children && typeof children === 'object' && 'props' in children) {
    return getTextFromChildren(children.props.children);
  }
  return '';
};

const isNumberedHeading = (text = '') => /^\d+\./.test(text.trim());

const TopicDetail = () => {
  const { topicId } = useParams();
  const topic = guideData.find(t => t.id === topicId);

  if (!topic) {
    return <Navigate to="/" />;
  }

  return (
    <PageShell accent="indigo">
      <ScrollProgressBar />
      <div className="container animate-fade-in topic-detail-wrap">
        <Link to="/learn" className="history-back">
          <ArrowLeft size={16} /> Back to Learn Hub
        </Link>

        <motion.article
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel markdown-content topic-detail-shell"
        >
          <header className="topic-detail-header">
            <span className="eyebrow"><BookOpen size={14} /> Reading Desk</span>
            <h1>{topic.title}</h1>
          </header>

          <div className="markdown-body">
            <ReactMarkdown
              components={{
                h2: ({ children }) => <h2 className="learn-main-section">{children}</h2>,
                h3: ({ children }) => {
                  const text = getTextFromChildren(children);
                  const headingClass = isNumberedHeading(text) ? 'learn-subtopic-heading' : 'learn-topic-heading';
                  return <h3 className={headingClass}>{children}</h3>;
                },
                p: ({ children }) => <p className="learn-paragraph">{children}</p>,
                ul: ({ children }) => <ul className="learn-list">{children}</ul>,
                ol: ({ children }) => <ol className="learn-list learn-list-numbered">{children}</ol>,
                li: ({ children }) => <li className="learn-list-item">{children}</li>
              }}
            >
              {topic.content}
            </ReactMarkdown>
          </div>
        </motion.article>
      </div>

      <style>{`
        .topic-detail-wrap {
          padding-top: 3rem;
          padding-bottom: 6rem;
          max-width: 1020px;
        }
        .topic-detail-shell {
          padding: clamp(1.5rem, 4.5vw, 3.25rem);
          border-radius: 28px;
          position: relative;
          overflow: hidden;
        }
        .topic-detail-shell::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: var(--accent-gradient);
        }
        .topic-detail-header {
          margin-bottom: 2.25rem;
          padding-bottom: 1.75rem;
          border-bottom: 1px solid var(--glass-border);
        }
        .topic-detail-header h1 {
          font-size: clamp(1.85rem, 4.8vw, 2.85rem);
          color: var(--text-primary);
          margin: 0;
          line-height: 1.12;
        }
        .topic-detail-shell .markdown-body {
          color: var(--text-secondary);
          font-size: 1.07rem;
          line-height: 1.85;
        }
        .learn-main-section {
          color: var(--text-primary);
          font-family: var(--font-display);
          font-size: clamp(1.4rem, 3.6vw, 1.95rem);
          margin: 2.75rem 0 1.2rem;
          border-bottom: 1px solid var(--glass-border);
          padding-bottom: 0.55rem;
        }
        .learn-topic-heading {
          color: var(--accent-primary);
          font-family: var(--font-display);
          font-size: clamp(1.16rem, 3vw, 1.45rem);
          margin: 2.1rem 0 0.9rem;
          display: flex;
          align-items: center;
          gap: 0.7rem;
          background: rgba(var(--accent-rgb), 0.08);
          padding: 0.72rem 1.05rem;
          border-left: 3px solid var(--accent-primary);
          border-radius: 0 12px 12px 0;
        }
        .learn-topic-heading::before {
          content: '▸';
          color: var(--accent-primary);
        }
        .learn-subtopic-heading {
          color: var(--accent-secondary);
          font-size: clamp(1.06rem, 2.8vw, 1.26rem);
          margin: 1.4rem 0 0.7rem 0.9rem;
          display: flex;
          align-items: center;
          gap: 0.55rem;
          background: rgba(var(--accent-2-rgb), 0.08);
          border-left: 3px solid var(--accent-secondary);
          border-radius: 0 10px 10px 0;
          padding: 0.62rem 0.95rem;
        }
        .learn-subtopic-heading::before {
          content: '•';
          color: var(--accent-secondary);
        }
        .learn-paragraph {
          margin: 0 0 1.05rem;
          color: var(--text-secondary);
          font-size: clamp(1rem, 2.4vw, 1.08rem);
          line-height: 1.85;
        }
        .learn-list {
          margin-bottom: 1.35rem;
          padding-left: 1.5rem;
          list-style: disc;
        }
        .learn-list-numbered { list-style: decimal; }
        .learn-list-item {
          margin-bottom: 0.65rem;
          color: var(--text-secondary);
        }
        .topic-detail-shell strong { color: var(--text-primary); }
        @media (max-width: 768px) {
          .learn-subtopic-heading { margin-left: 0.35rem; }
        }
      `}</style>
    </PageShell>
  );
};

export default TopicDetail;
