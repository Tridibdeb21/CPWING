import React, { useState, useEffect, useRef } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { Code, Zap, ArrowUpRight, Sparkles, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { PageShell, SpotlightCard } from '../components/DesignUI';

const Home = () => {
  const [galleryImages, setGalleryImages] = useState([]);
  const [galleryLoading, setGalleryLoading] = useState(true);
  const [galleryError, setGalleryError] = useState('');
  const [notices, setNotices] = useState([]);
  const [selectedGalleryImage, setSelectedGalleryImage] = useState(null);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const showcaseCards = useRef(new Map());
  const galleryPhase = useRef(0);
  const galleryOffset = useRef(0);
  const galleryTargetOffset = useRef(0);
  const lastActiveGalleryIndex = useRef(0);
  const updateGalleryCards = useRef(null);

  useEffect(() => {
    const loadNotices = async () => {
      const { data } = await supabase.from('notices').select('id, title, message').eq('active', true).order('created_at', { ascending: false }).limit(10);
      setNotices(data ?? []);
    };
    loadNotices();
  }, []);

  useEffect(() => {
    const loadHomeGallery = async () => {
      const { data, error } = await supabase
        .from('gallery_images')
        .select('id, title, storage_path, display_order')
        .eq('show_on_home', true)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: true });
      if (error) setGalleryError(error.message);
      else {
        setGalleryImages((data ?? []).map((image) => ({
          ...image,
          url: supabase.storage.from('site-gallery').getPublicUrl(image.storage_path).data.publicUrl
        })));
      }
      setGalleryLoading(false);
    };
    loadHomeGallery();
  }, []);

  useEffect(() => {
    if (!galleryImages.length) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let previousFrame = 0;
    let animationFrame;

    const positionCards = (timestamp) => {
      const elapsed = previousFrame ? timestamp - previousFrame : 0;
      previousFrame = timestamp;

      if (!reducedMotion) {
        galleryPhase.current = (galleryPhase.current + elapsed / 9000) % galleryImages.length;
      }

      const offsetDifference = galleryTargetOffset.current - galleryOffset.current;
      galleryOffset.current += reducedMotion
        ? offsetDifference
        : offsetDifference * Math.min(1, elapsed / 110);
      if (Math.abs(galleryTargetOffset.current - galleryOffset.current) < 0.0005) {
        galleryOffset.current = galleryTargetOffset.current;
      }

      const phase = ((galleryPhase.current + galleryOffset.current) % galleryImages.length + galleryImages.length) % galleryImages.length;
      const activeIndex = Math.round(phase) % galleryImages.length;
      if (activeIndex !== lastActiveGalleryIndex.current) {
        lastActiveGalleryIndex.current = activeIndex;
        setActiveGalleryIndex(activeIndex);
      }

      galleryImages.forEach((image, index) => {
        const element = showcaseCards.current.get(image.id);
        if (!element) return;

        let offset = index - phase;
        if (offset > galleryImages.length / 2) offset -= galleryImages.length;
        if (offset < -galleryImages.length / 2) offset += galleryImages.length;
        const distance = Math.abs(offset);
        const isVisible = distance <= 2.6;
        const yaw = Math.max(-26, Math.min(26, offset * -13));

        element.style.visibility = isVisible ? 'visible' : 'hidden';
        element.style.pointerEvents = isVisible ? 'auto' : 'none';
        element.style.zIndex = String(Math.round(1000 - distance * 100));
        element.style.opacity = String(Math.max(0, Math.min(1, 1.8 - distance * 0.5)));
        element.style.filter = `brightness(${Math.max(0.42, 1 - distance * 0.2)})`;
        element.style.transform = `translate(-50%, -50%) translateX(${offset * 238}px) translateZ(-${distance * 72}px) rotateY(${yaw}deg) rotateZ(${-offset * 0.5}deg) scale(${Math.max(0.7, 1 - distance * 0.12)})`;
        element.dataset.active = String(index === activeIndex);
      });

      updateGalleryCards.current = positionCards;
      if (!reducedMotion) animationFrame = requestAnimationFrame(positionCards);
    };

    animationFrame = requestAnimationFrame(positionCards);
    return () => {
      cancelAnimationFrame(animationFrame);
      updateGalleryCards.current = null;
    };
  }, [galleryImages]);

  useEffect(() => {
    if (!selectedGalleryImage) return undefined;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setSelectedGalleryImage(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [selectedGalleryImage]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12 }
    }
  };

  const itemVariants = {
    hidden: { y: 24, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 120, damping: 16 } }
  };

  const navigateGalleryTo = (targetIndex, direction = 0) => {
    const total = galleryImages.length;
    if (!total) return;

    const currentPhase = ((galleryPhase.current + galleryOffset.current) % total + total) % total;
    let offset = targetIndex - currentPhase;
    if (direction > 0) {
      while (offset <= 0) offset += total;
    } else if (direction < 0) {
      while (offset >= 0) offset -= total;
    } else {
      if (offset > total / 2) offset -= total;
      if (offset < -total / 2) offset += total;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      galleryPhase.current = targetIndex;
      galleryOffset.current = 0;
      galleryTargetOffset.current = 0;
      lastActiveGalleryIndex.current = targetIndex;
      setActiveGalleryIndex(targetIndex);
      updateGalleryCards.current?.(performance.now());
      return;
    }

    galleryTargetOffset.current = galleryOffset.current + offset;
  };

  return (
    <PageShell accent="emerald">
      <div className="container animate-fade-in home-page">
        {notices.length > 0 && (
          <div className="home-notice-bar" aria-label="Latest notices">
            <span className="home-notice-pill"><span className="live-dot" /> Live</span>
            <div className="home-notice-viewport">
              <div className="home-notice-track">
                {[...notices, ...notices].map((notice, index) => (
                  <span key={`${notice.id}-${index}`}>
                    <strong>{notice.title}:</strong> {notice.message}
                  </span>
                ))}
              </div>
            </div>
            <Link className="home-notice-all" to="/notices">All notices</Link>
          </div>
        )}

        {/* Monumental Editorial Hero */}
        <section className="home-hero">
          <motion.div
            className="floating-chip floating-chip-tl"
            animate={{ y: [0, -14, 0], rotate: [-3, 2, -3] }}
            transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
          >
            <img src="https://cdn.simpleicons.org/codeforces/10b981" alt="Codeforces" />
            <span>Codeforces</span>
          </motion.div>
          <motion.div
            className="floating-chip floating-chip-tr"
            animate={{ y: [0, 14, 0], rotate: [3, -2, 3] }}
            transition={{ repeat: Infinity, duration: 5.8, ease: 'easeInOut', delay: 0.6 }}
          >
            <img src="https://cdn.simpleicons.org/codechef/f59e0b" alt="CodeChef" />
            <span>CodeChef</span>
          </motion.div>
          <motion.div
            className="floating-chip floating-chip-bl"
            animate={{ y: [0, -12, 0], rotate: [2, -3, 2] }}
            transition={{ repeat: Infinity, duration: 5.2, ease: 'easeInOut', delay: 1.1 }}
          >
            <img src="https://cdn.simpleicons.org/leetcode/06b6d4" alt="LeetCode" />
            <span>LeetCode</span>
          </motion.div>
          <motion.div
            className="floating-chip floating-chip-br"
            animate={{ y: [0, 12, 0], rotate: [-2, 3, -2] }}
            transition={{ repeat: Infinity, duration: 6.2, ease: 'easeInOut', delay: 1.5 }}
          >
            <img src="https://cdn.simpleicons.org/cplusplus/818cf8" alt="C++" />
            <span>C++ STL</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45 }}
            className="home-hero-badge"
          >
            <Zap size={14} /> Welcome to the ultimate CP resource
          </motion.div>

          <motion.h1
            className="home-hero-title"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.55 }}
          >
            Master{' '}
            <span className="font-serif-accent text-gradient">Problem Solving</span>
          </motion.h1>

          <motion.p
            className="home-hero-subtitle"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.5 }}
          >
            The official Competitive Programming Wing of Premier University Computer Club. Join a community of problem solvers, elevate your coding skills, and conquer programming contests.
          </motion.p>

          <motion.div
            className="home-hero-cta"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.5 }}
          >
            <Link to="/learn" className="btn-primary home-cta-lg">
              Start Learning <ArrowUpRight size={18} />
            </Link>
            <Link to="/roadmap" className="btn-secondary home-cta-lg">
              View Roadmap
            </Link>
            <Link to="/contests" className="btn-secondary home-cta-lg">
              Upcoming CF Contest
            </Link>
          </motion.div>

          <motion.div
            className="home-hero-rule"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.4, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
        </section>

        {/* Running Activities — Asymmetric Bento Track Cards */}
        <section className="home-section">
          <div className="activity-title-wrap">
            <span className="activity-title-kicker"><Sparkles size={13} /> Running Activities</span>
            <h2 className="activity-title">Running <span className="font-serif-accent text-gradient">Activities</span></h2>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="home-tracks-grid"
          >
            <motion.div variants={itemVariants}>
              <SpotlightCard className="home-track-card home-track-emerald">
                <Link to="/level0" className="home-track-link">
                  <div className="home-track-top">
                    <div className="home-track-icon home-track-icon-emerald">
                      <Code size={28} />
                    </div>
                    <span className="home-track-index">01</span>
                  </div>
                  <h3 className="home-track-title">Level 0</h3>
                  <p className="home-track-desc">
                    Start from zero with C++ fundamentals, conditions, loops, arrays, and guided contests designed for beginners.
                  </p>
                  <div className="home-track-footer">
                    <span>Explore Level 0</span>
                    <ArrowUpRight size={18} className="home-track-arrow" />
                  </div>
                </Link>
              </SpotlightCard>
            </motion.div>

            <motion.div variants={itemVariants}>
              <SpotlightCard className="home-track-card home-track-amber">
                <Link to="/level1" className="home-track-link">
                  <div className="home-track-top">
                    <div className="home-track-icon home-track-icon-amber">
                      <Zap size={28} />
                    </div>
                    <span className="home-track-index">02</span>
                  </div>
                  <h3 className="home-track-title">Level 1</h3>
                  <p className="home-track-desc">
                    Move into problem-solving patterns like prefix sum, two pointers, STL, and number theory with practice contests.
                  </p>
                  <div className="home-track-footer">
                    <span>Explore Level 1</span>
                    <ArrowUpRight size={18} className="home-track-arrow" />
                  </div>
                </Link>
              </SpotlightCard>
            </motion.div>
          </motion.div>
        </section>

        {/* Campus Highlights Showcase */}
        {galleryError ? (
          <div className="dashboard-empty-state history-error" role="alert">Unable to load campus highlights: {galleryError}</div>
        ) : !galleryLoading && galleryImages.length > 0 && (
        <section className="home-section">
          <div className="activity-title-wrap">
            <span className="activity-title-kicker">Campus Highlights</span>
            <h2 className="activity-title">Moment of <span className="font-serif-accent text-gradient">CP Wing</span> Activity</h2>
            <p className="activity-title-sub">Snapshots from live problem solving, team practice, and bootcamp.</p>
          </div>

          <div className="showcase-frame">
            <div className="showcase-stage">
              {galleryImages.map((image, idx) => (
                  <button
                    key={image.id}
                    ref={(element) => {
                      if (element) showcaseCards.current.set(image.id, element);
                      else showcaseCards.current.delete(image.id);
                    }}
                    type="button"
                    className="showcase-card"
                    data-active={false}
                    style={{
                      '--card-accent': ['#3b82f6', '#22c55e', '#f59e0b', '#a78bfa'][idx % 4],
                      visibility: 'hidden',
                      pointerEvents: 'none',
                      opacity: 0
                    }}
                    onClick={() => setSelectedGalleryImage(image)}
                    aria-label={`View ${image.title} full-size`}
                  >
                    <img src={image.url} alt={image.title} />
                    <span className="showcase-card-shade" />
                    <span className="showcase-card-tag"><i /> CAMPUS MOMENT</span>
                    <span className="showcase-card-caption">
                      <small>CP WING · {String(idx + 1).padStart(2, '0')}</small>
                      <strong>{image.title}</strong>
                      <span>Snapshots from the CP Wing community.</span>
                    </span>
                    <span className="showcase-card-separator" aria-hidden="true" />
                    <span className="showcase-card-view" aria-hidden="true">DETAILS <ArrowUpRight size={14} /></span>
                  </button>
              ))}
            </div>
          </div>
          {galleryImages.length > 1 && (
            <div className="showcase-controls" role="group" aria-label="Campus highlight carousel controls">
              <button
                type="button"
                className="showcase-control-button"
                onClick={() => navigateGalleryTo((activeGalleryIndex - 1 + galleryImages.length) % galleryImages.length, -1)}
                aria-label="Previous campus highlight"
              >
                <ChevronLeft size={22} />
              </button>
              <div className="showcase-pagination" role="group" aria-label="Choose a campus highlight">
                {galleryImages.map((image, index) => (
                  <button
                    key={image.id}
                    type="button"
                    className="showcase-dot"
                    data-active={index === activeGalleryIndex}
                    aria-label={`Show campus highlight ${index + 1}`}
                    aria-current={index === activeGalleryIndex ? 'true' : undefined}
                    onClick={() => navigateGalleryTo(index)}
                  />
                ))}
              </div>
              <button
                type="button"
                className="showcase-control-button"
                onClick={() => navigateGalleryTo((activeGalleryIndex + 1) % galleryImages.length, 1)}
                aria-label="Next campus highlight"
              >
                <ChevronRight size={22} />
              </button>
            </div>
          )}
        </section>
        )}
      </div>
      {selectedGalleryImage && (
        <div
          className="showcase-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selectedGalleryImage.title}
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedGalleryImage(null);
          }}
        >
          <button type="button" className="showcase-lightbox-close" onClick={() => setSelectedGalleryImage(null)} aria-label="Close image">
            <X size={22} />
          </button>
          <img src={selectedGalleryImage.url} alt={selectedGalleryImage.title} />
        </div>
      )}

      <style>{`
        .home-page {
          padding-top: clamp(1rem, 3vw, 2.2rem);
          padding-bottom: clamp(3rem, 7vw, 6rem);
        }

        .home-hero {
          position: relative;
          text-align: center;
          max-width: 980px;
          margin: 0 auto 5.5rem;
          padding: clamp(2.5rem, 6vw, 4.5rem) 1rem 2rem;
        }

        .floating-chip {
          position: absolute;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.48rem 0.85rem;
          background: var(--surface-card-strong);
          border: 1px solid var(--glass-border-strong);
          border-radius: 999px;
          backdrop-filter: blur(14px);
          box-shadow: var(--shadow-card);
          font-family: var(--font-mono);
          font-size: 0.74rem;
          font-weight: 600;
          color: var(--text-secondary);
          pointer-events: none;
        }
        .floating-chip img {
          width: 18px;
          height: 18px;
          object-fit: contain;
        }
        .floating-chip-tl { top: 8%; left: -2%; }
        .floating-chip-tr { top: 14%; right: -2%; }
        .floating-chip-bl { bottom: 22%; left: 2%; }
        .floating-chip-br { bottom: 24%; right: 2%; }

        .home-hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.46rem 1.05rem;
          background: rgba(var(--accent-rgb), 0.1);
          border: 1px solid rgba(var(--accent-rgb), 0.3);
          border-radius: 999px;
          font-family: var(--font-mono);
          font-size: 0.76rem;
          font-weight: 600;
          letter-spacing: 0.04em;
          color: var(--accent-primary);
          margin-bottom: 1.75rem;
        }

        .home-hero-title {
          font-size: clamp(2.75rem, 8.8vw, 5.4rem);
          font-weight: 800;
          line-height: 1.02;
          letter-spacing: -0.04em;
          margin-bottom: 1.4rem;
        }

        .home-hero-subtitle {
          font-size: clamp(1.02rem, 2.4vw, 1.2rem);
          color: var(--text-secondary);
          max-width: 680px;
          margin: 0 auto 2.5rem;
          line-height: 1.72;
        }

        .home-hero-cta {
          display: flex;
          gap: 0.9rem;
          justify-content: center;
          flex-wrap: wrap;
        }

        .home-cta-lg {
          padding: 0.95rem 1.85rem;
          font-size: 1rem;
        }

        .home-hero-rule {
          height: 1px;
          max-width: 520px;
          margin: 4rem auto 0;
          background: linear-gradient(90deg, transparent, rgba(var(--accent-rgb), 0.5), rgba(var(--accent-2-rgb), 0.5), transparent);
          transform-origin: center;
        }

        .home-section {
          margin-bottom: 5.5rem;
        }

        .activity-title-wrap {
          text-align: center;
          margin: 0 auto 2.25rem;
          max-width: 780px;
        }

        .activity-title-kicker {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          margin-bottom: 0.75rem;
          padding: 0.34rem 0.85rem;
          border-radius: 999px;
          border: 1px solid rgba(var(--accent-rgb), 0.3);
          background: rgba(var(--accent-rgb), 0.1);
          color: var(--accent-primary);
          font-family: var(--font-mono);
          font-size: 0.72rem;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          font-weight: 700;
        }

        .activity-title {
          font-size: clamp(1.85rem, 5vw, 3rem);
          letter-spacing: -0.03em;
          color: var(--text-primary);
          margin: 0;
        }

        .activity-title-sub {
          margin: 0.75rem auto 0;
          max-width: 580px;
          color: var(--text-secondary);
          font-size: 1rem;
        }

        .home-tracks-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1.5rem;
          max-width: 1020px;
          margin: 0 auto;
        }

        .home-track-card {
          padding: 0;
          height: 100%;
          border-radius: 28px;
        }

        .home-track-emerald {
          --accent-rgb: 16, 185, 129;
          --accent-2-rgb: 6, 182, 212;
          background:
            radial-gradient(ellipse 80% 70% at 100% 0%, rgba(16, 185, 129, 0.14), transparent 55%),
            var(--surface-card);
        }

        .home-track-amber {
          --accent-rgb: 245, 158, 11;
          --accent-2-rgb: 249, 115, 22;
          background:
            radial-gradient(ellipse 80% 70% at 100% 0%, rgba(245, 158, 11, 0.14), transparent 55%),
            var(--surface-card);
        }

        .home-track-card:hover {
          transform: translateY(-6px);
        }

        .home-track-link {
          display: flex;
          flex-direction: column;
          height: 100%;
          padding: 2.2rem;
          gap: 0.9rem;
        }

        .home-track-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 0.5rem;
        }

        .home-track-icon {
          width: 60px;
          height: 60px;
          border-radius: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .home-track-icon-emerald {
          background: rgba(16, 185, 129, 0.14);
          border: 1px solid rgba(16, 185, 129, 0.32);
          color: #10b981;
        }
        .home-track-icon-amber {
          background: rgba(245, 158, 11, 0.14);
          border: 1px solid rgba(245, 158, 11, 0.32);
          color: #f59e0b;
        }

        .home-track-index {
          font-family: var(--font-mono);
          font-size: 2.4rem;
          font-weight: 700;
          line-height: 1;
          color: var(--text-muted);
          opacity: 0.25;
        }

        .home-track-title {
          font-size: 1.85rem;
          margin: 0;
          color: var(--text-primary);
        }

        .home-track-desc {
          color: var(--text-secondary);
          font-size: 1.02rem;
          line-height: 1.7;
          flex: 1;
        }

        .home-track-footer {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          margin-top: 0.75rem;
          font-family: var(--font-mono);
          font-size: 0.82rem;
          font-weight: 700;
          color: var(--text-primary);
          padding-top: 1rem;
          border-top: 1px solid var(--glass-border);
        }
        .home-track-emerald:hover .home-track-footer { color: #10b981; }
        .home-track-amber:hover .home-track-footer { color: #f59e0b; }
        .home-track-arrow { transition: transform 0.25s ease; }
        .home-track-card:hover .home-track-arrow { transform: translate(4px, -4px); }

        /* Showcase Carousel */
        .showcase-frame {
          position: relative;
          left: 50%;
          width: min(1500px, calc(100vw - 2rem));
          max-width: 1500px;
          margin: 0 auto;
          padding: 0.75rem 0 1rem;
          overflow: hidden;
          border: 1px solid transparent;
          border-radius: 32px;
          background: transparent;
          box-shadow: none;
          transform: translateX(-50%);
        }

        .showcase-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1.75rem;
          margin: 0 auto;
          padding: 0.2rem 0 0.5rem;
        }
        .showcase-control-button {
          display: grid;
          width: 42px;
          height: 42px;
          flex: 0 0 auto;
          place-items: center;
          padding: 0;
          color: #334155;
          background: #fff;
          border: 1px solid rgba(148, 163, 184, 0.28);
          border-radius: 50%;
          box-shadow: 0 8px 22px rgba(2, 6, 23, 0.22);
          cursor: pointer;
          transition: transform 180ms ease, box-shadow 180ms ease;
        }
        .showcase-control-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 11px 26px rgba(2, 6, 23, 0.3);
        }
        .showcase-control-button:focus-visible,
        .showcase-dot:focus-visible {
          outline: 3px solid #ef233c;
          outline-offset: 3px;
        }
        .showcase-pagination {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.55rem;
          min-height: 42px;
        }
        .showcase-dot {
          width: 8px;
          height: 8px;
          flex: 0 0 auto;
          padding: 0;
          background: #cbd5e1;
          border: 0;
          border-radius: 999px;
          cursor: pointer;
          transition: width 200ms ease, height 200ms ease, background 200ms ease;
        }
        .showcase-dot[data-active='true'] {
          width: 24px;
          height: 10px;
          background: #ef233c;
        }

        .showcase-stage {
          position: relative;
          height: 530px;
          perspective: 1500px;
          isolation: isolate;
        }

        .showcase-card {
          position: absolute;
          top: 50%;
          left: 50%;
          display: block;
          width: min(380px, 76vw);
          height: 480px;
          padding: 0;
          overflow: hidden;
          color: #f8fafc;
          text-align: left;
          background: #111318;
          border: 1px solid rgba(255, 255, 255, 0.18);
          border-radius: 30px;
          box-shadow: 0 24px 52px rgba(15, 23, 42, 0.28);
          transform-style: preserve-3d;
          transform-origin: center;
          transition: border-color 500ms ease, box-shadow 500ms ease;
          will-change: transform;
          cursor: pointer;
        }

        .showcase-card > img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .showcase-card-shade {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(2, 6, 12, 0.52) 0%, transparent 28%, rgba(2, 6, 12, 0.12) 48%, rgba(2, 6, 12, 0.9) 100%);
        }
        .showcase-card-tag {
          position: absolute;
          top: 1.1rem;
          left: 1.1rem;
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.42rem 0.75rem;
          color: #f8fafc;
          background: rgba(8, 12, 18, 0.76);
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 999px;
          backdrop-filter: blur(12px);
          font-family: var(--font-mono);
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.06em;
        }
        .showcase-card-tag i {
          width: 8px;
          height: 8px;
          background: var(--card-accent, #3b82f6);
          border-radius: 50%;
          box-shadow: 0 0 12px color-mix(in srgb, var(--card-accent, #3b82f6) 75%, transparent);
        }
        .showcase-card-caption {
          position: absolute;
          right: 1.15rem;
          bottom: 4.35rem;
          left: 1.2rem;
          display: grid;
          gap: 0.4rem;
        }
        .showcase-card-caption small {
          color: rgba(226, 232, 240, 0.76);
          font-family: var(--font-mono);
          font-size: 0.66rem;
          font-weight: 700;
          letter-spacing: 0.1em;
        }
        .showcase-card-caption strong {
          color: #f8fafc;
          font-size: clamp(1.25rem, 2.4vw, 1.75rem);
          font-family: var(--font-display);
          font-weight: 800;
          line-height: 1.2;
        }
        .showcase-card-caption > span {
          color: rgba(226, 232, 240, 0.88);
          font-size: 0.78rem;
          line-height: 1.45;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
          overflow: hidden;
        }
        .showcase-card-separator {
          position: absolute;
          right: 1.2rem;
          bottom: 3.55rem;
          left: 1.2rem;
          border-top: 1px solid rgba(226, 232, 240, 0.28);
        }
        .showcase-card-view {
          position: absolute;
          right: 1.2rem;
          bottom: 0.85rem;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.35rem;
          min-height: 2.1rem;
          padding: 0 0.85rem;
          color: #111827;
          background: #f8fafc;
          border: 1px solid rgba(255, 255, 255, 0.8);
          border-radius: 999px;
          font-family: var(--font-mono);
          font-size: 0.61rem;
          font-weight: 800;
          letter-spacing: 0.04em;
          white-space: nowrap;
          box-shadow: 0 5px 16px rgba(2, 6, 23, 0.25);
        }
        .showcase-card-view svg { width: 14px; height: 14px; }
        .showcase-card[data-active='true'] {
          border: 2px solid #3b82f6;
          box-shadow: 0 30px 65px rgba(15, 23, 42, 0.38), 0 0 0 1px rgba(59, 130, 246, 0.28);
        }
        .page-shell > .showcase-lightbox {
          position: fixed;
          inset: 0;
          z-index: 3000;
          display: grid;
          width: 100vw;
          height: 100vh;
          height: 100dvh;
          place-items: center;
          padding: 1rem;
          background: rgba(2, 6, 12, 0.92);
        }
        .showcase-lightbox > img { display: block; max-width: 94vw; max-height: 94vh; max-height: 94dvh; object-fit: contain; }
        .showcase-lightbox-close {
          position: absolute;
          top: 1rem;
          right: 1rem;
          display: grid;
          width: 2.75rem;
          height: 2.75rem;
          place-items: center;
          color: #fff;
          background: rgba(255, 255, 255, 0.12);
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
        }

        @media (max-width: 960px) {
          .floating-chip { display: none; }
          .showcase-card { width: min(360px, 74vw); height: 430px; }
          .showcase-stage { height: 490px; }
        }

        @media (max-width: 768px) {
          .home-tracks-grid { grid-template-columns: 1fr; }
          .home-track-link { padding: 1.5rem; }
          .showcase-frame { width: calc(100vw - 1rem); padding: 0.4rem 0; border-radius: 24px; }
          .showcase-stage { height: 420px; }
          .showcase-card { width: min(300px, 74vw); height: 370px; }
          .showcase-card-tag { top: 0.8rem; left: 0.8rem; font-size: 0.58rem; }
          .showcase-card-caption { right: 0.9rem; bottom: 4rem; left: 0.95rem; }
          .showcase-card-separator { right: 0.95rem; bottom: 3.2rem; left: 0.95rem; }
          .showcase-card-view { right: 0.85rem; bottom: 0.7rem; min-height: 2rem; padding: 0 0.7rem; font-size: 0.54rem; }
        }
        @media (max-width: 520px) {
          .showcase-stage { height: 370px; }
          .showcase-card { width: min(275px, 76vw); height: 325px; }
          .showcase-card-caption strong { font-size: 1.2rem; }
          .showcase-card-caption > span { font-size: 0.7rem; }
          .showcase-controls { gap: 1rem; }
          .showcase-control-button { width: 38px; height: 38px; }
          .showcase-pagination { gap: 0.4rem; }
        }
      `}</style>
    </PageShell>
  );
};

export default Home;
