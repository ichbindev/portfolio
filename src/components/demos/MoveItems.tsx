import { useCallback, useLayoutEffect, useRef, useState } from 'react';

export const TOTAL = 20_000;
const STAGGER = 700;
const FLIGHT = 1000;
/** Between the walls of a warehouse and its items, in CSS pixels. */
const PADDING = 10;

/** Where every item is. Moves start from here, so they can be interrupted. */
interface Items {
  /** 0 is in warehouse A, 1 in B, anything else on the way. */
  progress: Float32Array;
  /** Sideways offset, as a share of a warehouse's height. */
  drift: Float32Array;
}

interface Move {
  from: Items;
  /** How many items belong in warehouse B once it is over. */
  target: number;
  /** The one item to draw attention to, if only one was sent. */
  single: number | null;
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
  const wide = stage > 800;
  const gap = wide ? stage * 0.1 : 40;
  const inside = ((wide ? (stage - gap) / 2 : stage) - PADDING * 2) * ratio;

  // Whole device pixels, or the grid turns into a moire pattern.
  // Two at least, so that there is a gap between the items.
  let pixels = Math.max(2, Math.floor(Math.sqrt((inside * inside) / TOTAL)));
  const rowsAt = (size: number) => Math.ceil(TOTAL / Math.floor(inside / size));
  while (pixels > 2 && rowsAt(pixels) * pixels > inside * 0.85) pixels -= 1;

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

/** Sizes the canvas for its width and the screen it is on. */
const fit = (canvas: HTMLCanvasElement) => {
  const ratio = window.devicePixelRatio || 1;
  const floor = planFloor(canvas.clientWidth, ratio);
  const width = Math.round(canvas.clientWidth * ratio);
  const height = Math.round(floor.total * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
    canvas.style.height = `${floor.total}px`;
  }
  return { floor, ratio };
};

/** Brings `items` up to date. Returns whether the move is over. */
const advance = (items: Items, move: Move, columns: number, now: number) => {
  let finished = true;
  for (let i = 0; i < TOTAL; i++) {
    const goal = i < move.target ? 1 : 0;
    const from = move.from.progress[i];
    const fromDrift = move.from.drift[i];
    const delay =
      move.single === null ? ((i % columns) / columns) * STAGGER : 0;
    const t = clamp((now - move.start - delay) / FLIGHT);
    const eased = ease(t);
    if (t < 1 && (from !== goal || fromDrift !== 0)) finished = false;

    items.progress[i] = from + (goal - from) * eased;
    // Many items spread out, so they read as many things and not as a block.
    const spread = move.single === null ? ((i * 7919) % 101) / 101 - 0.5 : 0;
    const arc = Math.sin(Math.PI * t) * Math.abs(goal - from);
    items.drift[i] = fromDrift * (1 - eased) + arc * spread * 0.7;
  }
  return finished;
};

const draw = (
  canvas: HTMLCanvasElement,
  { floor, ratio }: ReturnType<typeof fit>,
  { progress, drift }: Items,
  single: number | null
) => {
  const context = canvas.getContext('2d');
  if (!context) return;

  const { columns, cell, offsetX, offsetY, width, height } = floor;
  const { color } = getComputedStyle(canvas);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = color;
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.strokeRect(1, 1, width - 2, height - 2);
  context.strokeRect(offsetX + 1, offsetY + 1, width - 2, height - 2);
  context.translate(PADDING, PADDING);

  const size = Math.max(1, Math.round(cell * ratio * 0.62)) / ratio;
  for (let i = 0; i < TOTAL; i++) {
    const aside = drift[i] * height;
    // One item alone is too small to follow, so it grows on the way.
    const scale =
      i === single ? 1 + Math.sin(Math.PI * clamp(progress[i])) * 5 : 1;
    context.fillRect(
      (i % columns) * cell + offsetX * progress[i] + (offsetX ? 0 : aside),
      Math.floor(i / columns) * cell +
        offsetY * progress[i] +
        (offsetX ? aside : 0),
      size * scale,
      size * scale
    );
  }
};

/** Trove: warehouse admins moving up to 20,000 items at a time. */
const MoveItems = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frame = useRef(0);
  const move = useRef<Move | null>(null);
  const items = useRef<Items | null>(null);
  const [moved, setMoved] = useState(0);

  /** Draws now, and keeps going until nothing is in the air. */
  const paint = useCallback(() => {
    const step = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      items.current ??= {
        progress: new Float32Array(TOTAL),
        drift: new Float32Array(TOTAL),
      };
      const layout = fit(canvas);
      const current = move.current;
      const finished =
        !current ||
        advance(
          items.current,
          current,
          layout.floor.columns,
          performance.now()
        );
      draw(canvas, layout, items.current, current?.single ?? null);
      if (finished) move.current = null;
      else frame.current = requestAnimationFrame(step);
    };
    cancelAnimationFrame(frame.current);
    step();
  }, []);

  // A layout effect, because the canvas gets its height here and HomePage may
  // scroll to something below it straight afterwards.
  useLayoutEffect(() => {
    paint();
    window.addEventListener('resize', paint);

    // Moving to a sharper screen changes the pixel ratio without a resize.
    let screenQuery: MediaQueryList | undefined;
    const watchScreen = () => {
      screenQuery = window.matchMedia?.(
        `(resolution: ${window.devicePixelRatio}dppx)`
      );
      screenQuery?.addEventListener('change', onScreenChange, { once: true });
    };
    const onScreenChange = () => {
      paint();
      watchScreen();
    };
    watchScreen();

    return () => {
      window.removeEventListener('resize', paint);
      screenQuery?.removeEventListener('change', onScreenChange);
      cancelAnimationFrame(frame.current);
    };
  }, [paint]);

  const moveTo = (target: number) => {
    if (!items.current) return;
    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    move.current = {
      from: {
        progress: items.current.progress.slice(),
        drift: items.current.drift.slice(),
      },
      target,
      // While others are still in the air, it is a bulk move like any other.
      single: target - moved === 1 && !move.current ? moved : null,
      start: reduced ? -Infinity : performance.now(),
    };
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
