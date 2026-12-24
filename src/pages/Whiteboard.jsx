import React, { useEffect, useRef, useState } from 'react';
import { Eraser, PenLine, RotateCcw, Trash2, Download, Hand, ImagePlus, PenTool } from 'lucide-react';
import { PageShell } from '../components/DesignUI';

const DEFAULT_COLOR = '#0ea5e9';
const DEFAULT_PEN_SIZE = 3;
const DEFAULT_ERASER_SIZE = 20;
const INITIAL_CANVAS_WIDTH = 2200;
const INITIAL_CANVAS_HEIGHT = 1400;
const EXPAND_TRIGGER_OFFSET = 180;
const EXPAND_STEP = 900;
const PEN_COLORS = ['#0ea5e9', '#ef4444', '#22c55e', '#a855f7', '#f59e0b', '#111827', '#ffffff'];
const PEN_CURSOR = 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2732%27 height=%2732%27 viewBox=%270 0 32 32%27%3E%3Ccircle cx=%2716%27 cy=%2716%27 r=%277%27 fill=%27none%27 stroke=%27%23000000%27 stroke-width=%272%27/%3E%3Ccircle cx=%2716%27 cy=%2716%27 r=%272%27 fill=%27%230ea5e9%27/%3E%3C/svg%3E") 16 16, crosshair';
const ERASER_CURSOR = 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2732%27 height=%2732%27 viewBox=%270 0 32 32%27%3E%3Ccircle cx=%2716%27 cy=%2716%27 r=%279%27 fill=%27%23ffffff%27 stroke=%27%23000000%27 stroke-width=%272%27/%3E%3C/svg%3E") 16 16, crosshair';
const WHITEBOARD_STORAGE_KEY = 'cpwing.whiteboard.state.v1';

const Whiteboard = () => {
  const canvasRef = useRef(null);
  const viewportRef = useRef(null);
  const fileInputRef = useRef(null);
  const drawingRef = useRef(false);
  const panningRef = useRef(false);
  const imageActionRef = useRef(null);
  const lastPointRef = useRef({ x: 0, y: 0 });
  const panStartRef = useRef({ x: 0, y: 0, scrollLeft: 0, scrollTop: 0 });

  const [tool, setTool] = useState('pen');
  const [penSize, setPenSize] = useState(DEFAULT_PEN_SIZE);
  const [eraserSize, setEraserSize] = useState(DEFAULT_ERASER_SIZE);
  const [penColor, setPenColor] = useState(DEFAULT_COLOR);
  const [, setHistory] = useState([]);
  const [imageItems, setImageItems] = useState([]);
  const [selectedImageId, setSelectedImageId] = useState(null);
  const [boardSize, setBoardSize] = useState({ width: INITIAL_CANVAS_WIDTH, height: INITIAL_CANVAS_HEIGHT });

  const saveBoardStateToStorage = (imagesOverride, scrollOverride) => {
    const canvas = canvasRef.current;
    const viewport = viewportRef.current;
    if (!canvas || !viewport) return;

    const payload = {
      width: canvas.width,
      height: canvas.height,
      data: canvas.toDataURL('image/png'),
      images: imagesOverride || imageItems,
      scrollLeft: scrollOverride ? scrollOverride.scrollLeft : viewport.scrollLeft,
      scrollTop: scrollOverride ? scrollOverride.scrollTop : viewport.scrollTop,
      savedAt: Date.now()
    };

    try {
      localStorage.setItem(WHITEBOARD_STORAGE_KEY, JSON.stringify(payload));
    } catch (error) {
      console.warn('Unable to persist whiteboard state:', error);
    }
  };

  const loadBoardStateFromStorage = () => {
    try {
      const raw = localStorage.getItem(WHITEBOARD_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.data || !parsed.width || !parsed.height) return null;
      return parsed;
    } catch {
      return null;
    }
  };

  const fillWhiteBackground = (ctx, width, height) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  };

  const initializeCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const persisted = loadBoardStateFromStorage();
    const initialWidth = persisted ? persisted.width : INITIAL_CANVAS_WIDTH;
    const initialHeight = persisted ? persisted.height : INITIAL_CANVAS_HEIGHT;

    canvas.width = initialWidth;
    canvas.height = initialHeight;
    setBoardSize({ width: initialWidth, height: initialHeight });
    const ctx = canvas.getContext('2d');
    fillWhiteBackground(ctx, canvas.width, canvas.height);

    if (persisted) {
      const image = new Image();
      image.onload = () => {
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      };
      image.src = persisted.data;
      setImageItems(Array.isArray(persisted.images) ? persisted.images : []);
    }
  };

  const saveSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const snapshot = {
      data: canvas.toDataURL('image/png'),
      width: canvas.width,
      height: canvas.height,
      images: imageItems.map((item) => ({ ...item }))
    };
    setHistory((prev) => [...prev.slice(-19), snapshot]);
  };

  const restoreSnapshot = (snapshot) => {
    const canvas = canvasRef.current;
    if (!canvas || !snapshot) return;

    canvas.width = snapshot.width;
    canvas.height = snapshot.height;
    setBoardSize({ width: snapshot.width, height: snapshot.height });

    const ctx = canvas.getContext('2d');
    fillWhiteBackground(ctx, canvas.width, canvas.height);

    const image = new Image();
    image.onload = () => {
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    };
    image.src = snapshot.data;

    setImageItems(snapshot.images || []);
    setSelectedImageId(null);
  };

  const growCanvas = (direction) => {
    const canvas = canvasRef.current;
    const viewport = viewportRef.current;
    if (!canvas || !viewport) return;

    const prev = {
      data: canvas.toDataURL('image/png'),
      width: canvas.width,
      height: canvas.height
    };

    let nextWidth = canvas.width;
    let nextHeight = canvas.height;
    let offsetX = 0;
    let offsetY = 0;

    if (direction === 'left' || direction === 'right') {
      nextWidth += EXPAND_STEP;
      if (direction === 'left') offsetX = EXPAND_STEP;
    }

    if (direction === 'up' || direction === 'down') {
      nextHeight += EXPAND_STEP;
      if (direction === 'up') offsetY = EXPAND_STEP;
    }

    canvas.width = nextWidth;
    canvas.height = nextHeight;
    setBoardSize({ width: nextWidth, height: nextHeight });

    const ctx = canvas.getContext('2d');
    fillWhiteBackground(ctx, nextWidth, nextHeight);

    const image = new Image();
    image.onload = () => {
      ctx.drawImage(image, offsetX, offsetY, prev.width, prev.height);
    };
    image.src = prev.data;

    if (direction === 'left') {
      viewport.scrollLeft += EXPAND_STEP;
      lastPointRef.current.x += EXPAND_STEP;
      setImageItems((prevItems) => prevItems.map((item) => ({ ...item, x: item.x + EXPAND_STEP })));
    }

    if (direction === 'up') {
      viewport.scrollTop += EXPAND_STEP;
      lastPointRef.current.y += EXPAND_STEP;
      setImageItems((prevItems) => prevItems.map((item) => ({ ...item, y: item.y + EXPAND_STEP })));
    }
  };

  const expandCanvasIfNeeded = (point) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (point.x < EXPAND_TRIGGER_OFFSET) {
      growCanvas('left');
      point.x += EXPAND_STEP;
    } else if (point.x > canvas.width - EXPAND_TRIGGER_OFFSET) {
      growCanvas('right');
    }

    if (point.y < EXPAND_TRIGGER_OFFSET) {
      growCanvas('up');
      point.y += EXPAND_STEP;
    } else if (point.y > canvas.height - EXPAND_TRIGGER_OFFSET) {
      growCanvas('down');
    }
  };

  useEffect(() => {
    initializeCanvas();
    const viewport = viewportRef.current;
    if (!viewport) return;

    const persisted = loadBoardStateFromStorage();
    if (persisted) {
      viewport.scrollLeft = Math.max(0, persisted.scrollLeft || 0);
      viewport.scrollTop = Math.max(0, persisted.scrollTop || 0);
    } else {
      viewport.scrollLeft = Math.floor((INITIAL_CANVAS_WIDTH - viewport.clientWidth) / 2);
      viewport.scrollTop = Math.floor((INITIAL_CANVAS_HEIGHT - viewport.clientHeight) / 2);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getPoint = (event) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const source = event.touches ? event.touches[0] : event;
    return {
      x: source.clientX - rect.left,
      y: source.clientY - rect.top
    };
  };

  const startInteraction = (event) => {
    event.preventDefault();

    if (tool === 'move') {
      const source = event.touches ? event.touches[0] : event;
      const viewport = viewportRef.current;
      panningRef.current = true;
      panStartRef.current = {
        x: source.clientX,
        y: source.clientY,
        scrollLeft: viewport.scrollLeft,
        scrollTop: viewport.scrollTop
      };
      return;
    }

    if (imageActionRef.current) return;

    saveSnapshot();
    drawingRef.current = true;
    lastPointRef.current = getPoint(event);
    setSelectedImageId(null);
  };

  const moveInteraction = (event) => {
    if (tool === 'move' && panningRef.current) {
      event.preventDefault();
      const source = event.touches ? event.touches[0] : event;
      const viewport = viewportRef.current;
      const deltaX = source.clientX - panStartRef.current.x;
      const deltaY = source.clientY - panStartRef.current.y;
      viewport.scrollLeft = panStartRef.current.scrollLeft - deltaX;
      viewport.scrollTop = panStartRef.current.scrollTop - deltaY;
      return;
    }

    if (!drawingRef.current) return;
    event.preventDefault();

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const point = getPoint(event);

    expandCanvasIfNeeded(point);

    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = tool === 'eraser' ? eraserSize : penSize;
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : penColor;

    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();

    lastPointRef.current = point;
  };

  const stopInteraction = () => {
    if (drawingRef.current) saveBoardStateToStorage();
    drawingRef.current = false;
    panningRef.current = false;
  };

  const clearBoard = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    saveSnapshot();
    fillWhiteBackground(ctx, canvas.width, canvas.height);
    setImageItems([]);
    setSelectedImageId(null);
    saveBoardStateToStorage([]);
  };

  const undo = () => {
    setHistory((prev) => {
      if (!prev.length) return prev;
      const next = [...prev];
      const last = next.pop();
      restoreSnapshot(last);
      setTimeout(() => saveBoardStateToStorage(last.images || []), 0);
      return next;
    });
  };

  const loadImageFromSource = (src) => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Image load failed'));
    image.src = src;
  });

  const readAsDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Unable to read file'));
    reader.readAsDataURL(file);
  });

  const addImageItem = async (src) => {
    const canvas = canvasRef.current;
    const viewport = viewportRef.current;
    if (!canvas || !viewport) return;

    try {
      const image = await loadImageFromSource(src);
      const maxWidth = viewport.clientWidth * 0.75;
      const maxHeight = viewport.clientHeight * 0.75;
      const scale = Math.min(1, maxWidth / image.width, maxHeight / image.height);
      const width = Math.max(60, Math.floor(image.width * scale));
      const height = Math.max(60, Math.floor(image.height * scale));

      const x = Math.max(0, Math.min(viewport.scrollLeft + (viewport.clientWidth - width) / 2, canvas.width - width));
      const y = Math.max(0, Math.min(viewport.scrollTop + (viewport.clientHeight - height) / 2, canvas.height - height));

      saveSnapshot();
      const id = `img-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
      setImageItems((prev) => {
        const next = [...prev, { id, src, x, y, width, height }];
        setTimeout(() => saveBoardStateToStorage(next), 0);
        return next;
      });
      setSelectedImageId(id);
      setTool('move');
    } catch (error) {
      console.error('Unable to add image:', error);
    }
  };

  const handleImageFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const src = await readAsDataUrl(file);
    await addImageItem(src);
  };

  const handleFileInputChange = async (event) => {
    const file = event.target.files && event.target.files[0];
    await handleImageFile(file);
    event.target.value = '';
  };

  useEffect(() => {
    const onPaste = async (event) => {
      const items = event.clipboardData && event.clipboardData.items;
      if (!items || !items.length) return;

      for (const item of items) {
        if (item.type && item.type.startsWith('image/')) {
          event.preventDefault();
          const file = item.getAsFile();
          await handleImageFile(file);
          break;
        }
      }
    };

    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageItems]);

  const startImageMove = (event, imageId) => {
    event.preventDefault();
    event.stopPropagation();

    const source = event.touches ? event.touches[0] : event;
    const item = imageItems.find((img) => img.id === imageId);
    if (!item) return;

    saveSnapshot();
    setSelectedImageId(imageId);
    imageActionRef.current = {
      id: imageId,
      mode: 'move',
      startX: source.clientX,
      startY: source.clientY,
      initialX: item.x,
      initialY: item.y
    };
  };

  const startImageResize = (event, imageId) => {
    event.preventDefault();
    event.stopPropagation();

    const source = event.touches ? event.touches[0] : event;
    const item = imageItems.find((img) => img.id === imageId);
    if (!item) return;

    saveSnapshot();
    setSelectedImageId(imageId);
    imageActionRef.current = {
      id: imageId,
      mode: 'resize',
      startX: source.clientX,
      startY: source.clientY,
      initialWidth: item.width,
      initialHeight: item.height
    };
  };

  useEffect(() => {
    const onPointerMove = (event) => {
      if (!imageActionRef.current) return;

      const source = event.touches ? event.touches[0] : event;
      const action = imageActionRef.current;

      setImageItems((prev) => prev.map((item) => {
        if (item.id !== action.id) return item;

        if (action.mode === 'move') {
          const dx = source.clientX - action.startX;
          const dy = source.clientY - action.startY;
          return {
            ...item,
            x: Math.max(0, Math.min(action.initialX + dx, boardSize.width - item.width)),
            y: Math.max(0, Math.min(action.initialY + dy, boardSize.height - item.height))
          };
        }

        if (action.mode === 'resize') {
          const dx = source.clientX - action.startX;
          const dy = source.clientY - action.startY;
          return {
            ...item,
            width: Math.max(30, action.initialWidth + dx),
            height: Math.max(30, action.initialHeight + dy)
          };
        }

        return item;
      }));
    };

    const onPointerUp = () => {
      if (imageActionRef.current) saveBoardStateToStorage();
      imageActionRef.current = null;
    };

    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    window.addEventListener('touchmove', onPointerMove, { passive: false });
    window.addEventListener('touchend', onPointerUp);

    return () => {
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardSize.width, boardSize.height]);

  const deleteSelectedImage = () => {
    if (!selectedImageId) return;
    saveSnapshot();
    setImageItems((prev) => {
      const next = prev.filter((item) => item.id !== selectedImageId);
      setTimeout(() => saveBoardStateToStorage(next), 0);
      return next;
    });
    setSelectedImageId(null);
  };

  const downloadBoard = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;
    const exportCtx = exportCanvas.getContext('2d');
    exportCtx.drawImage(canvas, 0, 0);

    for (const item of imageItems) {
      const image = await loadImageFromSource(item.src);
      exportCtx.drawImage(image, item.x, item.y, item.width, item.height);
    }

    const link = document.createElement('a');
    link.download = 'cpwing-dry-run-board.png';
    link.href = exportCanvas.toDataURL('image/png');
    link.click();
  };

  const getCanvasCursor = () => {
    if (tool === 'move') return 'grab';
    if (tool === 'eraser') return ERASER_CURSOR;
    return PEN_CURSOR;
  };

  useEffect(() => {
    const persistOnUnload = () => {
      const viewport = viewportRef.current;
      saveBoardStateToStorage(undefined, viewport ? { scrollLeft: viewport.scrollLeft, scrollTop: viewport.scrollTop } : undefined);
    };

    window.addEventListener('beforeunload', persistOnUnload);
    return () => window.removeEventListener('beforeunload', persistOnUnload);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageItems]);

  return (
    <PageShell accent="cyan">
      <div className="container animate-fade-in wb-page">
        <div className="editorial-hero" style={{ marginBottom: '2rem' }}>
          <span className="eyebrow"><PenTool size={14} /> Studio Canvas</span>
          <h1>
            Dry Run <span className="font-serif-accent text-gradient">Whiteboard</span>
          </h1>
        </div>

        <div className="glass-panel wb-guidelines">
          <h3>Feature Guidelines</h3>
          <ul>
            <li>Use Pen and Eraser to dry run your logic step by step.</li>
            <li>Switch to Move to pan around the board in any direction.</li>
            <li>Use Add Image or Ctrl+V to insert an image, then drag to move and drag the corner to resize.</li>
            <li>Use Undo for recent actions, Clear to reset, and Save to download the board.</li>
          </ul>
        </div>

        <div className="glass-panel wb-deck">
          <div className="wb-toolbar">
            <div className="wb-tool-group">
              <button type="button" onClick={() => setTool('pen')} className={`wb-btn ${tool === 'pen' ? 'is-active' : ''}`}>
                <PenLine size={15} /> Pen
              </button>
              <button type="button" onClick={() => setTool('eraser')} className={`wb-btn ${tool === 'eraser' ? 'is-active' : ''}`}>
                <Eraser size={15} /> Eraser
              </button>
              <button type="button" onClick={() => setTool('move')} className={`wb-btn ${tool === 'move' ? 'is-active' : ''}`}>
                <Hand size={15} /> Move
              </button>
            </div>

            <div className="wb-tool-group">
              {PEN_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => { setTool('pen'); setPenColor(color); }}
                  aria-label={`Select pen color ${color}`}
                  className={`wb-swatch ${penColor === color && tool === 'pen' ? 'is-active' : ''}`}
                  style={{ background: color }}
                />
              ))}
            </div>

            <label className="wb-slider-wrap">
              <span>{tool === 'eraser' ? 'Eraser Size' : 'Pen Size'}</span>
              <input
                type="range"
                min={tool === 'eraser' ? '8' : '1'}
                max={tool === 'eraser' ? '80' : '24'}
                value={tool === 'eraser' ? eraserSize : penSize}
                onChange={(event) => {
                  const nextSize = Number(event.target.value);
                  if (tool === 'eraser') setEraserSize(nextSize);
                  else setPenSize(nextSize);
                }}
              />
            </label>

            <div className="wb-tool-group">
              <button type="button" onClick={undo} className="wb-btn"><RotateCcw size={15} /> Undo</button>
              <button type="button" onClick={clearBoard} className="wb-btn wb-btn-danger"><Trash2 size={15} /> Clear</button>
              <button type="button" onClick={downloadBoard} className="wb-btn"><Download size={15} /> Save</button>
              <button type="button" onClick={() => fileInputRef.current && fileInputRef.current.click()} className="wb-btn"><ImagePlus size={15} /> Add Image</button>
              <button
                type="button"
                onClick={deleteSelectedImage}
                disabled={!selectedImageId}
                className={`wb-btn ${selectedImageId ? 'wb-btn-danger' : ''}`}
              >
                <Trash2 size={15} /> Delete Selected Image
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileInputChange}
              style={{ display: 'none' }}
            />
          </div>

          <div ref={viewportRef} className="wb-viewport">
            <div style={{ width: `${boardSize.width}px`, height: `${boardSize.height}px`, position: 'relative' }}>
              <canvas
                ref={canvasRef}
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'block',
                  background: '#ffffff',
                  touchAction: 'none',
                  cursor: getCanvasCursor()
                }}
                onMouseDown={startInteraction}
                onMouseMove={moveInteraction}
                onMouseUp={stopInteraction}
                onMouseLeave={stopInteraction}
                onTouchStart={startInteraction}
                onTouchMove={moveInteraction}
                onTouchEnd={stopInteraction}
              />

              {imageItems.map((item) => {
                const selected = selectedImageId === item.id;
                return (
                  <div
                    key={item.id}
                    style={{
                      position: 'absolute',
                      left: `${item.x}px`,
                      top: `${item.y}px`,
                      width: `${item.width}px`,
                      height: `${item.height}px`,
                      border: selected ? '2px solid var(--accent-primary)' : '1px dashed rgba(148, 163, 184, 0.7)',
                      boxSizing: 'border-box',
                      cursor: 'move',
                      userSelect: 'none'
                    }}
                    onMouseDown={(event) => startImageMove(event, item.id)}
                    onTouchStart={(event) => startImageMove(event, item.id)}
                  >
                    <img src={item.src} alt="whiteboard item" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'fill', pointerEvents: 'none' }} />
                    {selected && (
                      <div
                        style={{
                          position: 'absolute',
                          right: '-7px',
                          bottom: '-7px',
                          width: '14px',
                          height: '14px',
                          borderRadius: '4px',
                          background: 'var(--accent-primary)',
                          border: '2px solid #ffffff',
                          cursor: 'nwse-resize'
                        }}
                        onMouseDown={(event) => startImageResize(event, item.id)}
                        onTouchStart={(event) => startImageResize(event, item.id)}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .wb-page { padding-top: 2.5rem; padding-bottom: 4.5rem; }
        .wb-guidelines {
          max-width: 1260px;
          margin: 0 auto 1.1rem;
          padding: 1.1rem 1.35rem;
          border-radius: 18px;
        }
        .wb-guidelines h3 {
          font-family: var(--font-mono);
          font-size: 0.78rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--accent-primary);
          margin-bottom: 0.55rem;
        }
        .wb-guidelines ul {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 0.45rem 1.25rem;
          color: var(--text-secondary);
          font-size: 0.9rem;
        }
        .wb-guidelines li { position: relative; padding-left: 1rem; }
        .wb-guidelines li::before {
          content: '·';
          color: var(--accent-primary);
          position: absolute;
          left: 0;
          font-weight: 800;
        }
        .wb-deck {
          max-width: 1260px;
          margin: 0 auto;
          padding: 1rem;
          border-radius: 24px;
        }
        .wb-toolbar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem;
          margin-bottom: 0.9rem;
          border-radius: 16px;
          background: var(--surface-subtle);
          border: 1px solid var(--glass-border);
        }
        .wb-tool-group {
          display: inline-flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.4rem;
        }
        .wb-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.5rem 0.85rem;
          border-radius: 999px;
          border: 1px solid var(--glass-border-strong);
          background: var(--surface-card);
          color: var(--text-secondary);
          font-family: var(--font-body);
          font-size: 0.86rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.18s ease;
        }
        .wb-btn:hover:not(:disabled) { color: var(--text-primary); border-color: rgba(var(--accent-rgb), 0.5); }
        .wb-btn.is-active {
          background: rgba(var(--accent-rgb), 0.18);
          border-color: var(--accent-primary);
          color: var(--accent-primary);
        }
        .wb-btn-danger {
          border-color: rgba(251, 113, 133, 0.45);
          background: rgba(251, 113, 133, 0.12);
          color: #fb7185;
        }
        .wb-btn:disabled { opacity: 0.45; cursor: not-allowed; }
        .wb-swatch {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: 2px solid rgba(148, 163, 184, 0.45);
          cursor: pointer;
          padding: 0;
          transition: transform 0.18s ease;
        }
        .wb-swatch.is-active {
          border-color: var(--accent-primary);
          transform: scale(1.2);
          box-shadow: 0 0 0 2px rgba(var(--accent-rgb), 0.35);
        }
        .wb-slider-wrap {
          display: inline-flex;
          align-items: center;
          gap: 0.55rem;
          color: var(--text-secondary);
          font-family: var(--font-mono);
          font-size: 0.78rem;
          font-weight: 600;
        }
        .wb-slider-wrap input { cursor: pointer; accent-color: var(--accent-primary); }
        .wb-viewport {
          width: 100%;
          height: clamp(500px, 68vh, 800px);
          min-height: 460px;
          overflow: auto;
          border-radius: 16px;
          border: 1px solid var(--glass-border-strong);
          background: #e2e8f0;
        }
      `}</style>
    </PageShell>
  );
};

export default Whiteboard;
