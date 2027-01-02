import { useEffect, useRef, useState } from 'react';
import PixelCat from '../PixelCat';

/** Seconds. The two totals are real; how they split into calls is not. */
const LONGEST = 6.4;
const PAGE = { name: 'Page', length: 3.2 };
const CALLS = [
  { name: 'Event', length: 1.6 },
  { name: 'Users', length: 0.9 },
  { name: 'Logo', length: 0.7 },
];

const LANES = [
  {
    name: 'One after another',
    fur: 'tuxedo' as const,
    total: 6.4,
    bars: [PAGE, ...CALLS].map((bar, index, all) => ({
      ...bar,
      start: all.slice(0, index).reduce((sum, { length }) => sum + length, 0),
    })),
  },
  {
    name: 'Page, then the rest together',
    fur: 'tabby' as const,
    total: 4.8,
    bars: [
      { ...PAGE, start: 0 },
      ...CALLS.map((call) => ({ ...call, start: PAGE.length })),
    ],
  },
];

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Cvent: page load time cut by running network calls in parallel. */
const LoadRace = () => {
  // Finished until a race starts, so the chart can be read without running it.
  const [elapsed, setElapsed] = useState(LONGEST);
  const [reduced, setReduced] = useState(false);
  const frame = useRef(0);
  const running = elapsed < LONGEST;

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const race = () => {
    cancelAnimationFrame(frame.current);
    setReduced(
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    );
    const start = performance.now();
    const tick = () => {
      const seconds = Math.min(LONGEST, (performance.now() - start) / 1000);
      setElapsed(seconds);
      if (seconds < LONGEST) frame.current = requestAnimationFrame(tick);
    };
    tick();
  };

  const shown = ({ start, length }: { start: number; length: number }) => {
    const share = clamp((elapsed - start) / length);
    // Without motion a bar appears once its call is done.
    return reduced ? Math.floor(share) : share;
  };

  return (
    <div className="race">
      {LANES.map(({ name, fur, total, bars }) => {
        const done = elapsed >= total;
        // Both run the same distance, and each takes as long as its page.
        const way = reduced && !done ? 0 : clamp(elapsed / total);
        return (
          <div
            key={name}
            className={done ? 'race__lane is-done' : 'race__lane'}
          >
            <div className="race__label">
              <h4>{name}</h4>
              <span className="race__time">
                {Math.min(elapsed, total).toFixed(1)}
                <small>s</small>
              </span>
            </div>
            <div aria-hidden="true">
              <div className="race__course">
                <div
                  style={{ left: `${way * 100}%`, translate: `-${way * 100}%` }}
                >
                  <PixelCat
                    fur={fur}
                    pose={done ? 'sit' : way ? 'walk' : 'stand'}
                    frame={done ? 0 : elapsed * 14}
                  />
                </div>
              </div>
              <div className="race__track">
                {bars.map((bar, row) => (
                  <span
                    key={bar.name}
                    style={{
                      gridRow: row + 1,
                      left: `${(bar.start / LONGEST) * 100}%`,
                      width: `${(bar.length / LONGEST) * 100}%`,
                      clipPath: `inset(0 ${(1 - shown(bar)) * 100}% 0 0)`,
                    }}
                  >
                    {bar.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        );
      })}
      <div className="demo-controls">
        <button type="button" className="button" onClick={race}>
          {running ? 'Start again' : 'Race them'}
        </button>
        <p role="status">
          {running
            ? 'Loading both…'
            : '1.6 seconds faster, a quarter of the wait gone.'}
        </p>
      </div>
    </div>
  );
};

export default LoadRace;
