import { useCallback, useEffect, useRef } from 'react';
import Calculator from './Calculator';
import Placeholder from './Placeholder';

const INTRO = ['IT', 'ALL', 'CAME', 'FROM', 'THIS'];

/**
 * Where it started. The camera is so close to the calculator that its screen
 * fills the window, just like the scenes before it, and then it pulls back.
 */
const Beginnings = () => {
  const section = useRef<HTMLElement>(null);
  const progress = useRef(1);

  useEffect(() => {
    const element = section.current;
    const device = element?.querySelector<HTMLElement>('.calculator');
    const screen = element?.querySelector<HTMLElement>('.calculator__screen');
    const pin = device?.parentElement;
    const track = pin?.parentElement;
    if (!element || !device || !screen || !pin || !track) return;
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let frame = 0;

    const place = () => {
      frame = 0;
      const { top, height } = track.getBoundingClientRect();
      const view = window.innerHeight;
      const distance = height - pin.offsetHeight;
      const scrolled = Math.min(1, Math.max(0, -top / distance));
      // Holds the close-up for a moment first, then stops before the end.
      const t =
        motion?.matches || distance < 1
          ? 1
          : Math.min(1, Math.max(0, (scrolled - 0.18) / 0.6));
      progress.current = t;
      element.classList.toggle('is-near', t < 0.86);
      if (t === 1) {
        device.style.transform = '';
        return;
      }
      // Offsets ignore transforms, so these are the calculator's real places.
      const x =
        pin.getBoundingClientRect().left +
        device.offsetLeft +
        screen.offsetLeft +
        screen.offsetWidth / 2;
      const y = device.offsetTop + screen.offsetTop + screen.offsetHeight / 2;
      const width = element.offsetWidth;
      const closest =
        1.04 * Math.max(width / screen.offsetWidth, view / screen.offsetHeight);
      const eased = t * t * (3 - 2 * t);
      const scale = closest ** (1 - eased);
      const near = (scale - 1) / (closest - 1);
      device.style.transformOrigin = `${screen.offsetLeft + screen.offsetWidth / 2}px ${screen.offsetTop + screen.offsetHeight / 2}px`;
      device.style.transform = `translate(${(width / 2 - x) * near}px, ${(view / 2 - y) * near}px) scale(${scale})`;
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(place);
    };
    // Tabbing to a key while the camera is close would land somewhere off screen.
    const pullBack = () => {
      if (progress.current === 1) return;
      const { bottom } = track.getBoundingClientRect();
      window.scrollBy({
        top: bottom - window.innerHeight,
        behavior: 'instant',
      });
    };
    place();
    device.addEventListener('focusin', pullBack);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      device.removeEventListener('focusin', pullBack);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  const intro = useCallback(() => (progress.current < 0.62 ? INTRO : null), []);

  return (
    <section
      className="beginnings"
      aria-labelledby="beginnings-title"
      ref={section}
    >
      <div className="beginnings__track">
        <div className="beginnings__pin">
          <Calculator intro={intro} />
        </div>
      </div>
      <div className="beginnings__side">
        <div className="beginnings__text">
          <h2 id="beginnings-title">It all came from this.</h2>
          <p>
            I started programming in 7th grade, on a graphing calculator. First
            came math tools for Algebra, then text-based games that I passed
            around to classmates.
          </p>
          <p>
            That turned into a Computer Science degree from the University of
            Texas at Austin, where I found out that what I enjoy most is
            building products.
          </p>
          <p>Every key works. PRGM has a game on it.</p>
          <Placeholder>
            What was one of your real calculator games called, and how did it
            play? The one on here is a stand-in.
          </Placeholder>
        </div>
      </div>
    </section>
  );
};

export default Beginnings;
