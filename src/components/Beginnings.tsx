import { useCallback, useLayoutEffect, useRef } from 'react';
import Calculator from './Calculator';
import Placeholder from './Placeholder';

const TALL_INTRO = ['IT', 'ALL', 'CAME', 'FROM', 'THIS'];
const WIDE_INTRO = ['IT ALL', 'CAME FROM', 'THIS'];

const ZOOM_SECONDS = 2.2;

/**
 * Where it started. With `zoom` it comes on as a close-up of the calculator's
 * screen, which looks just like the scenes before it, and the camera pulls
 * back. Each new number does that again; whoever scrolls here sees it all.
 */
const Beginnings = ({ zoom }: { zoom: number }) => {
  const section = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const progress = useRef(1);

  // A layout effect, so that nothing in between is ever painted.
  useLayoutEffect(() => {
    const element = section.current;
    const device = element?.querySelector<HTMLElement>('.calculator');
    const screen = element?.querySelector<HTMLElement>('.calculator__screen');
    if (!zoom || !element || !device || !screen) return;
    element.scrollIntoView({ behavior: 'instant' });
    title.current?.focus({ preventScroll: true });
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    const start = performance.now();
    const finish = () => {
      cancelAnimationFrame(frame);
      progress.current = 1;
      device.style.transform = '';
      element.classList.remove('is-near');
    };
    // Measured once, while nothing is transformed.
    const { left, top, width, height } = screen.getBoundingClientRect();
    const own = device.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const view = { width: element.offsetWidth, height: window.innerHeight };
    const closest = 1.04 * Math.max(view.width / width, view.height / height);
    device.style.transformOrigin = `${x - own.left}px ${y - own.top}px`;

    const place = (now: number) => {
      // Holds the close-up for a moment first.
      const seconds = Math.max(0, now - start) / 1000;
      const t = Math.min(1, Math.max(0, (seconds - 0.7) / ZOOM_SECONDS));
      progress.current = t;
      element.classList.toggle('is-near', t < 0.86);
      if (t === 1) {
        finish();
        return;
      }
      const scale = closest ** (1 - t * t * (3 - 2 * t));
      const near = (scale - 1) / (closest - 1);
      device.style.transform = `translate(${(view.width / 2 - x) * near}px, ${(view.height / 2 - y) * near}px) scale(${scale})`;
      frame = requestAnimationFrame(place);
    };
    place(start);
    window.addEventListener('resize', finish);
    return () => {
      window.removeEventListener('resize', finish);
      finish();
    };
  }, [zoom]);

  const intro = useCallback(() => {
    if (progress.current >= 0.62) return null;
    return window.innerWidth > window.innerHeight ? WIDE_INTRO : TALL_INTRO;
  }, []);

  return (
    <section
      className="beginnings"
      aria-labelledby="beginnings-title"
      ref={section}
    >
      <div className="beginnings__device">
        <Calculator intro={intro} />
      </div>
      <div className="beginnings__text">
        <h2 id="beginnings-title" ref={title} tabIndex={-1}>
          It all came from this.
        </h2>
        <p>
          I started programming in 7th grade, on a graphing calculator. First
          came math tools for Algebra, then text-based games that I passed
          around to classmates.
        </p>
        <p>
          That turned into a Computer Science degree from the University of
          Texas at Austin, where I found out that what I enjoy most is building
          products.
        </p>
        <p>Every key works. PRGM has a game on it.</p>
        <Placeholder>
          What was one of your real calculator games called, and how did it
          play? The one on here is a stand-in.
        </Placeholder>
      </div>
    </section>
  );
};

export default Beginnings;
