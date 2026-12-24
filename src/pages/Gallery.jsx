import React, { useEffect, useState } from 'react';
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { PageShell } from '../components/DesignUI';
import { supabase } from '../lib/supabase';

const Gallery = () => {
  const [photos, setPhotos] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadPhotos = async () => {
      const { data, error: queryError } = await supabase
        .from('gallery_images')
        .select('id, title, storage_path, display_order')
        .eq('show_in_gallery', true)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: true });
      if (queryError) setError(queryError.message);
      else {
        setPhotos((data ?? []).map((photo) => ({
          ...photo,
          url: supabase.storage.from('site-gallery').getPublicUrl(photo.storage_path).data.publicUrl
        })));
      }
      setLoading(false);
    };
    loadPhotos();
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedIndex(null);
      if (selectedIndex === null) return;
      if (event.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev + 1) % photos.length);
      }
      if (event.key === 'ArrowLeft') {
        setSelectedIndex((prev) => (prev - 1 + photos.length) % photos.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [photos.length, selectedIndex]);

  const selectedPhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  return (
    <PageShell accent="amber">
      <div className="container animate-fade-in gallery-page">
        <div className="editorial-hero">
          <span className="eyebrow"><Camera size={14} /> Exhibition Wall</span>
          <h1>
            Participation in different <span className="font-serif-accent text-gradient">IUPC and ICPC</span>
          </h1>
          <p>
            Commemorating our participation and excellence in various national programming competitions, reflecting the dedication and collaborative spirit of the Premier University Computer Club competitive programming community.
          </p>
        </div>

        {loading ? (
          <div className="auth-loading">Loading gallery photos...</div>
        ) : error ? (
          <div className="dashboard-empty-state history-error" role="alert">Unable to load gallery photos: {error}</div>
        ) : photos.length === 0 ? (
          <div className="dashboard-empty-state">No gallery photos have been added yet.</div>
        ) : (
        <div className="gallery-grid">
          {photos.map((photo, idx) => (
            <motion.button
              type="button"
              key={photo.id}
              className="glass-panel gallery-frame"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.25) }}
              onClick={() => setSelectedIndex(idx)}
            >
              <div className="gallery-media">
                <img
                  src={photo.url}
                  alt={photo.title}
                  className="gallery-photo"
                  loading="lazy"
                  decoding="async"
                />
                <div className="gallery-hover-overlay">
                  <span className="gallery-zoom-chip"><ZoomIn size={15} /> View photo</span>
                </div>
              </div>
              <div className="gallery-caption">
                <span className="gallery-title">{photo.title}</span>
                <span className="gallery-num">{String(idx + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}</span>
              </div>
            </motion.button>
          ))}
        </div>
        )}

        <AnimatePresence>
          {selectedPhoto && (
            <motion.div
              className="gallery-lightbox"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedIndex(null)}
            >
              <motion.div
                className="gallery-lightbox-content"
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.22 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="gallery-lightbox-bar">
                  <span className="gallery-lightbox-count">
                    {String(selectedIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
                  </span>
                  <span className="gallery-lightbox-title">{selectedPhoto.title}</span>
                  <button
                    className="gallery-lightbox-close"
                    onClick={() => setSelectedIndex(null)}
                    aria-label="Close image preview"
                    type="button"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="gallery-lightbox-stage">
                  <button
                    type="button"
                    className="gallery-lb-nav gallery-lb-prev"
                    onClick={() => setSelectedIndex((prev) => (prev - 1 + photos.length) % photos.length)}
                    aria-label="Previous photo"
                  >
                    <ChevronLeft size={22} />
                  </button>
                  <img
                    src={selectedPhoto.url}
                    alt={selectedPhoto.title}
                    className="gallery-lightbox-image"
                  />
                  <button
                    type="button"
                    className="gallery-lb-nav gallery-lb-next"
                    onClick={() => setSelectedIndex((prev) => (prev + 1) % photos.length)}
                    aria-label="Next photo"
                  >
                    <ChevronRight size={22} />
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        .gallery-page { padding-top: 3.5rem; padding-bottom: 6rem; }
        .gallery-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 310px), 1fr));
          gap: 1.5rem;
        }
        .gallery-frame {
          padding: 0.75rem;
          border-radius: 22px;
          text-align: left;
          cursor: zoom-in;
          display: flex;
          flex-direction: column;
          background: var(--surface-card);
        }
        .gallery-frame:hover {
          transform: translateY(-5px);
          border-color: rgba(var(--accent-rgb), 0.55);
        }
        .gallery-media {
          position: relative;
          border-radius: 16px;
          overflow: hidden;
          height: clamp(220px, 48vw, 290px);
          background: #090d14;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .gallery-photo {
          width: 100%;
          height: 100%;
          object-fit: contain;
          transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .gallery-frame:hover .gallery-photo { transform: scale(1.03); }
        .gallery-hover-overlay {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          background: rgba(7, 10, 15, 0.35);
          opacity: 0;
          transition: opacity 0.25s ease;
        }
        .gallery-frame:hover .gallery-hover-overlay { opacity: 1; }
        .gallery-zoom-chip {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.45rem 0.9rem;
          border-radius: 999px;
          background: rgba(7, 10, 15, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.25);
          color: #ffffff;
          font-family: var(--font-mono);
          font-size: 0.74rem;
          font-weight: 600;
        }
        .gallery-caption {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0.95rem 0.45rem 0.3rem;
        }
        .gallery-title {
          color: var(--text-primary);
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 1rem;
          letter-spacing: 0.01em;
        }
        .gallery-num {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          color: var(--accent-primary);
          font-weight: 700;
        }

        .gallery-lightbox {
          position: fixed;
          inset: 0;
          z-index: 100;
          background: rgba(5, 8, 13, 0.88);
          backdrop-filter: blur(12px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
        }
        .gallery-lightbox-content {
          width: min(1120px, 96vw);
          max-height: 92vh;
          border-radius: 22px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: #0c111a;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }
        .gallery-lightbox-bar {
          display: grid;
          grid-template-columns: auto 1fr auto;
          align-items: center;
          gap: 1rem;
          padding: 0.9rem 1.2rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .gallery-lightbox-count {
          font-family: var(--font-mono);
          font-size: 0.76rem;
          color: #94a3b8;
        }
        .gallery-lightbox-title {
          text-align: center;
          color: #f8fafc;
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 1.05rem;
          letter-spacing: 0.03em;
        }
        .gallery-lightbox-close {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(255, 255, 255, 0.06);
          color: #ffffff;
          cursor: pointer;
          display: grid;
          place-items: center;
        }
        .gallery-lightbox-close:hover { background: var(--accent-primary); border-color: var(--accent-primary); }
        .gallery-lightbox-stage {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          background: #06090e;
        }
        .gallery-lightbox-image {
          max-width: min(88vw, 960px);
          max-height: min(74vh, 720px);
          object-fit: contain;
          border-radius: 12px;
        }
        .gallery-lb-nav {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 42px;
          height: 42px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(7, 10, 15, 0.75);
          color: #ffffff;
          display: grid;
          place-items: center;
          cursor: pointer;
          backdrop-filter: blur(8px);
        }
        .gallery-lb-nav:hover { background: var(--accent-primary); border-color: var(--accent-primary); }
        .gallery-lb-prev { left: 1rem; }
        .gallery-lb-next { right: 1rem; }
      `}</style>
    </PageShell>
  );
};

export default Gallery;
