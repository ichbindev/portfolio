import { useCallback, useEffect, useRef, useState } from 'react';

export const TOTAL = 20_000;
const STAGGER = 700;
const FLIGHT = 1000;
/** Between the walls of a warehouse and its items, in CSS pixels. */
const PADDING = 10;

interface Move {
  /** Items [from, to) are in the air. */
  from: number;
  to: number;
  toB: boolean;
  start: number;
}

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const clamp = (t: number) => Math.min(1, Math.max(0, t));

interface Floor {
  columns: number;
  /** Size of one item's square, in CSS pixels. */
  cell: number;
  /** Where warehouse B is, relative to A. */
  offsetX: number;
  offsetY: number;
  /** Outer size of one warehouse. */
  width: number;
  height: number;
  /** Height of the whole drawing. */
  total: number;
}

/** Fits two warehouses of 20,000 items each into the given width. */
export const planFloor = (stage: number, ratio: number): Floor => {
  // Side by side, or stacked where there is no room for that.
  const wide = stage > 640;
  const gap = wide ? stage * 0.1 : 40;
  const inside = ((wide ? (stage - gap) / 2 : stage) - PADDING * 2) * ratio;

  // Whole device pixels, or the grid turns into a moire pattern.
  let pixels = Math.max(1, Math.floor(Math.sqrt((inside * inside) / TOTAL)));
  const rowsAt = (size: number) => Math.ceil(TOTAL / Math.floor(inside / size));
  while (pixels > 1 && rowsAt(pixels) * pixels > inside * 0.85) pixels -= 1;

  const columns = Math.floor(inside / pixels);
  const cell = pixels / ratio;
  const width = columns * cell + PADDING * 2;
  const height = rowsAt(pixels) * cell + PADDING * 2;
  const offsetX = wide ? stage - width : 0;
  const offsetY = wide ? 0 : height + gap;
  return {
    columns,
    cell,
    offsetX,
    offsetY,
    width,
    height,
    total: offsetY + height,
  };
};

/**
 * Draws all the items: `moved` of them in warehouse B, the rest in A, and any
 * that are part of `move` somewhere in between. Returns whether it is finished.
 */
const draw = (
  canvas: HTMLCanvasElement,
  moved: number,
  move: Move | null,
  now: number
) => {
  const context = canvas.getContext('2d');
  if (!context) return true;

  const ratio = window.devicePixelRatio || 1;
  const stage = canvas.clientWidth;
  const floor = planFloor(stage, ratio);
  const { columns, cell, offsetX, offsetY } = floor;
  if (canvas.width !== Math.round(stage * ratio)) {
    canvas.width = Math.round(stage * ratio);
    canvas.height = Math.round(floor.total * ratio);
    canvas.style.height = `${floor.total}px`;
  }
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, stage, floor.total);

  const styles = getComputedStyle(canvas);
  context.fillStyle = styles.color;
  context.strokeStyle = styles.color;
  context.lineWidth = 2;
  context.strokeRect(1, 1, floor.width - 2, floor.height - 2);
  context.strokeRect(
    offsetX + 1,
    offsetY + 1,
    floor.width - 2,
    floor.height - 2
  );
  context.translate(PADDING, PADDING);

  const size = Math.max(1, Math.round(cell * ratio * 0.62)) / ratio;
  let finished = true;

  for (let i = 0; i < TOTAL; i++) {
    const column = i % columns;
    let progress = i < moved ? 1 : 0;
    let drift = 0;
    let scale = 1;

    if (move && i >= move.from && i < move.to) {
      const single = move.to - move.from === 1;
      const delay = single ? 0 : (column / columns) * STAGGER;
      const t = clamp((now - move.start - delay) / FLIGHT);
      if (t < 1) finished = false;
      progress = move.toB ? ease(t) : 1 - ease(t);
      const arc = Math.sin(Math.PI * t);
      // One item alone is too small to follow, so it grows on the way.
      if (single) scale = 1 + arc * 5;
      // Many spread out, so they read as many things and not as a block.
      else drift = arc * (((i * 7919) % 101) / 101 - 0.5) * floor.height * 0.7;
    }

    context.fillRect(
      column * cell + offsetX * progress + (offsetX ? 0 : drift),
      Math.floor(i / columns) * cell +
        offsetY * progress +
        (offsetX ? drift : 0),
      size * scale,
      size * scale
    );
  }

  return finished;
};

/** Trove: warehouse admins moving up to 20,000 items at a time. */
const MoveItems = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frame = useRef(0);
  const move = useRef<Move | null>(null);
  const settled = useRef(0);
  const [moved, setMoved] = useState(0);

  /** Draws now, and keeps going until nothing is in the air. */
  const paint = useCallback(() => {
    const step = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      if (draw(canvas, settled.current, move.current, performance.now())) {
        move.current = null;
      } else {
        frame.current = requestAnimationFrame(step);
      }
    };
    cancelAnimationFrame(frame.current);
    step();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === 'undefined') return;
    let width = 0;
    const observer = new ResizeObserver(() => {
      // Drawing sets the height, which must not count as another resize.
      if (canvas.clientWidth === width) return;
      width = canvas.clientWidth;
      canvas.width = 0;
      paint();
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [paint]);

  const moveTo = (target: number) => {
    const toB = target > moved;
    move.current = window.matchMedia?.('(prefers-reduced-motion: reduce)')
      .matches
      ? null
      : {
          from: Math.min(moved, target),
          to: Math.max(moved, target),
          toB,
          start: performance.now(),
        };
    settled.current = target;
    setMoved(target);
    paint();
  };

  const count = (value: number) => value.toLocaleString('en-US');
  const full = moved === TOTAL;

  return (
    <div className="move-items">
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className="demo-controls">
        <button
          type="button"
          className="button"
          onClick={() => moveTo(full ? 0 : TOTAL)}
        >
          {full
            ? 'Send them all back'
            : `Move ${moved ? 'the other' : 'all'} ${count(TOTAL - moved)}`}
        </button>
        {!full && (
          <button
            type="button"
            className="button button--quiet"
            onClick={() => moveTo(moved + 1)}
          >
            Move 1
          </button>
        )}
        <p role="status">
          Warehouse A: {count(TOTAL - moved)}. Warehouse B: {count(moved)}.
        </p>
      </div>
    </div>
  );
};

export default MoveItems;
