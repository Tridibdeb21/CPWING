import React from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { Heart, Sparkles, Target, Zap, TrendingUp, Users, Quote, Coffee } from 'lucide-react';
import { PageShell, ScrollProgressBar, SpotlightCard } from '../components/DesignUI';

const Motivation = () => {
  const sections = [
    {
      icon: <Heart size={26} color="#22c55e" />,
      tint: '#22c55e',
      title: "Reward for Codeforces Streak",
      content: `If anyone maintains a Codeforces streak, he/she will be rewarded by the authority. This is not only a prize system, it is a commitment to discipline and consistency. In competitive programming, daily effort matters more than occasional bursts of hard work, and a streak proves that you are showing up even on difficult days.\n\nA streak means you are continuously training your brain to think algorithmically under pressure. Some days you may solve easy problems, and some days you may struggle for hours, but the habit itself builds momentum. Over time, this consistency improves your speed, confidence, and contest performance in a way that random practice never can.\n\nThe authority wants to recognize that mindset. Keep your streak alive, stay honest with your progress, and treat each day as one small step forward. The reward is both symbolic and practical: it celebrates your dedication and encourages others in the community to build the same winning routine.`
    },
    {
      icon: <Zap size={26} color="#f59e0b" />,
      tint: '#f59e0b',
      title: "Confronting The 'Wrong Answer' Blues",
      content: `Getting a "Wrong Answer" after three hours of intense concentration is one of the most painful feelings in CP. But here is the secret: **Every 'WA' is an invitation to think deeper.**\n\nWhen your logic fails, your brain is actually mapping out the boundaries of the problem. You aren't "failing"—you are performing a search through the space of possible solutions. Most beginners quit here, but the masters know that the "Acceptance" is just a byproduct of staying in the struggle for 10 minutes longer than everyone else.`
    },
    {
      icon: <TrendingUp size={26} color="#38bdf8" />,
      tint: '#38bdf8',
      title: "Breaking the 'Rating Plateau'",
      content: `Is your Codeforces rating flat? Good. That means you've reached a baseline of stability. Skill growth in CP doesn't look like a straight line; it looks like a **Staircase**.\n\nYou spend weeks or months on a flat "plateau" where it feels like you're learning nothing. In reality, your subconscious is gathering patterns. One day, everything will "click," and your rating will skyrocket in a single contest. Do not mistake a plateau for a lack of progress. You are just building the foundation for the next jump.`
    },
    {
      icon: <Users size={26} color="#a78bfa" />,
      tint: '#a78bfa',
      title: "The 'Grandmaster' Illusion",
      content: `It's easy to look at a 15-year-old Grandmaster and feel completely inadequate. **Comparison is the thief of joy.**\n\nYou are seeing their Chapter 20, while you are only on your Chapter 1. Most legends have been solving puzzles since they were in primary school. Your only competition is the person you were yesterday. If you can solve one problem today that you couldn't solve yesterday, you are winning at life.`
    },
    {
      icon: <Target size={26} color="#fb7185" />,
      tint: '#fb7185',
      title: "The Infinite Value of Failure",
      content: `In Competitive Programming, failure is **Information**. A Time Limit Exceeded (TLE) isn't a rejection; it's the computer telling you: *"Your logic is beautiful, but I need it to be faster."*\n\nA Runtime Error isn't a crash; it's a hint: *"You're looking outside the box, but you forgot to check the boundaries."*\n\nIf you solve 10 problems on your first try, you learned nothing. If you solve 1 problem on your 50th try, you just gained a skill you will keep for the rest of your life.`
    },
    {
      icon: <Coffee size={26} color="#d97706" />,
      tint: '#d97706',
      title: "Beyond the Code: A Life Skill",
      content: `Competitive Programming isn't just about coding; it's about developing a high-performance brain. The ability to sit for hours, stay calm under pressure, and break down seemingly impossible tasks into small steps is a superpower.\n\nWhether you become a Software Engineer, a Data Scientist, or an Entrepreneur, the grit you build here will make you successful in any career path. You aren't just solving puzzles—you are training yourself to be an elite, resilient thinker.`
    }
  ];

  return (
    <PageShell accent="rose">
      <ScrollProgressBar />
      <div className="container animate-fade-in motivation-page">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="editorial-hero"
        >
          <span className="eyebrow"><Sparkles size={14} /> For the days when the code won't run</span>
          <h1>
            Code with <span className="font-serif-accent text-gradient">Passion</span>, <br />
            Conquer with <span style={{ color: 'var(--accent-secondary)' }}>Logic</span>
          </h1>
          <p>
            Competitive Programming is a marathon, not a sprint. When the verdicts are red and your rating is down, remember why you started.
          </p>
        </motion.div>

        <div className="motivation-list">
          {sections.map((section, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45 }}
            >
              <SpotlightCard className="motivation-card" style={{ '--tint': section.tint }}>
                <div className="motivation-left">
                  <div className="motivation-icon-box" style={{ background: `${section.tint}18`, borderColor: `${section.tint}3c` }}>
                    {section.icon}
                  </div>
                  <span className="motivation-idx">0{idx + 1}</span>
                </div>
                <div className="motivation-body">
                  <h2>{section.title}</h2>
                  <div className="motivation-text">{section.content}</div>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="motivation-quote-wrap"
        >
          <div className="glass-panel motivation-quote">
            <Quote size={42} className="motivation-quote-mark" />
            <p className="motivation-quote-text">
              "It is not that I'm so smart. But I stay with the questions much longer."
            </p>
            <p className="motivation-quote-author">— Albert Einstein</p>
          </div>
        </motion.div>

        <div className="motivation-cta">
          <p>Ready to give it one more try?</p>
          <button
            type="button"
            onClick={() => window.location.href = 'https://codeforces.com'}
            className="btn-primary"
            style={{ padding: '1rem 2.4rem', fontSize: '1.05rem' }}
          >
            Open Codeforces <Zap size={18} />
          </button>
        </div>
      </div>

      <style>{`
        .motivation-page { padding-top: 4rem; padding-bottom: 6rem; }
        .motivation-list {
          display: grid;
          gap: 1.65rem;
          max-width: 920px;
          margin: 0 auto;
        }
        .motivation-card {
          display: grid;
          grid-template-columns: 76px 1fr;
          gap: 1.75rem;
          align-items: start;
          padding: clamp(1.5rem, 3.8vw, 2.4rem);
          border-radius: 26px;
          border-left: 3px solid var(--tint);
        }
        .motivation-left {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.7rem;
        }
        .motivation-icon-box {
          width: 58px;
          height: 58px;
          border-radius: 17px;
          border: 1px solid transparent;
          display: grid;
          place-items: center;
        }
        .motivation-idx {
          font-family: var(--font-mono);
          font-size: 0.76rem;
          font-weight: 700;
          color: var(--tint);
        }
        .motivation-body h2 {
          font-size: clamp(1.32rem, 3.5vw, 1.78rem);
          margin-bottom: 0.9rem;
          color: var(--text-primary);
        }
        .motivation-text {
          color: var(--text-secondary);
          font-size: clamp(0.98rem, 2.4vw, 1.08rem);
          line-height: 1.85;
          white-space: pre-line;
        }
        .motivation-quote-wrap {
          margin-top: 4.5rem;
          text-align: center;
        }
        .motivation-quote {
          display: inline-block;
          max-width: 780px;
          padding: clamp(2rem, 5vw, 3.5rem);
          border-radius: 30px;
          position: relative;
          background:
            radial-gradient(ellipse 80% 70% at 50% 0%, rgba(var(--accent-rgb), 0.14), transparent 65%),
            var(--surface-card);
        }
        .motivation-quote-mark {
          color: var(--accent-primary);
          opacity: 0.4;
          margin-bottom: 1rem;
        }
        .motivation-quote-text {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: clamp(1.6rem, 4.5vw, 2.45rem);
          line-height: 1.28;
          color: var(--text-primary);
          margin-bottom: 1.25rem;
        }
        .motivation-quote-author {
          font-family: var(--font-mono);
          font-size: 0.85rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--accent-primary);
        }
        .motivation-cta {
          margin-top: 4rem;
          text-align: center;
        }
        .motivation-cta p {
          color: var(--text-secondary);
          margin-bottom: 1.35rem;
          font-size: 1.08rem;
        }
        @media (max-width: 640px) {
          .motivation-card { grid-template-columns: 1fr; gap: 1rem; }
          .motivation-left { flex-direction: row; justify-content: flex-start; }
        }
      `}</style>
    </PageShell>
  );
};

export default Motivation;
